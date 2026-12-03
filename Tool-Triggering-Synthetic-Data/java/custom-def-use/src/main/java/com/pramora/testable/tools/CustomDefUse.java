package com.pramora.testable.tools;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import javax.tools.JavaCompiler;
import javax.tools.StandardJavaFileManager;
import javax.tools.ToolProvider;
import javax.xml.parsers.DocumentBuilderFactory;
import javax.xml.parsers.ParserConfigurationException;

import com.sun.source.tree.AssignmentTree;
import com.sun.source.tree.CompilationUnitTree;
import com.sun.source.tree.CompoundAssignmentTree;
import com.sun.source.tree.ExpressionTree;
import com.sun.source.tree.IdentifierTree;
import com.sun.source.tree.MethodTree;
import com.sun.source.tree.Tree;
import com.sun.source.tree.UnaryTree;
import com.sun.source.tree.VariableTree;
import com.sun.source.util.JavacTask;
import com.sun.source.util.TreeScanner;
import com.sun.source.util.Trees;

import org.w3c.dom.Element;
import org.w3c.dom.NodeList;
import org.xml.sax.SAXException;

/**
 * Def-use coverage from the source AST joined with JaCoCo line coverage. A definition is
 * covered when its line and at least one use line of the same variable ran; a use is covered
 * when its line ran. This is a line-level approximation, not path coverage.
 */
public final class CustomDefUse {

    private CustomDefUse() {
    }

    private static final class Variable {
        private final List<Long> defs = new ArrayList<>();
        private final List<Long> uses = new ArrayList<>();
    }

    public static void main(String[] args) throws IOException, ParserConfigurationException, SAXException {
        List<Path> sources;
        try (Stream<Path> files = Files.walk(Path.of(args[0]))) {
            sources = files.filter(p -> p.toString().endsWith(".java")).sorted().collect(Collectors.toList());
        }
        Map<String, Set<Long>> covered = coveredLines(Path.of(args[1]));
        JavaCompiler compiler = ToolProvider.getSystemJavaCompiler();
        int[] totals = new int[4];
        List<String> report = new ArrayList<>();
        try (StandardJavaFileManager manager = compiler.getStandardFileManager(null, null, null)) {
            JavacTask task = (JavacTask) compiler.getTask(null, manager, null, null, null,
                    manager.getJavaFileObjectsFromPaths(sources));
            Trees trees = Trees.instance(task);
            for (CompilationUnitTree unit : task.parse()) {
                String file = unit.getPackageName().toString().replace('.', '/') + "/"
                        + Path.of(unit.getSourceFile().toUri()).getFileName();
                Set<Long> ran = covered.getOrDefault(file, Set.of());
                unit.accept(new TreeScanner<Void, Void>() {
                    @Override
                    public Void visitMethod(MethodTree method, Void unused) {
                        for (Map.Entry<String, Variable> item : variables(unit, trees, method).entrySet()) {
                            Variable v = item.getValue();
                            int usesRun = (int) v.uses.stream().filter(ran::contains).count();
                            int defsRun = (int) v.defs.stream().filter(d -> ran.contains(d) && usesRun > 0).count();
                            totals[0] += v.defs.size();
                            totals[1] += defsRun;
                            totals[2] += v.uses.size();
                            totals[3] += usesRun;
                            report.add(file + "#" + method.getName() + " " + item.getKey() + " defs=" + defsRun + "/"
                                    + v.defs.size() + " uses=" + usesRun + "/" + v.uses.size());
                        }
                        return super.visitMethod(method, unused);
                    }
                }, null);
            }
        }
        if (totals[0] == 0 || totals[2] == 0) {
            throw new IllegalStateException("no definitions or uses found under " + args[0]);
        }
        report.add("all-defs=" + totals[1] + "/" + totals[0] + " all-uses=" + totals[3] + "/" + totals[2]);
        Path out = Path.of(args[2]);
        Files.createDirectories(out.getParent());
        Files.write(out, report);
        System.out.println("custom-def-use: " + report.get(report.size() - 1));
    }

    private static Map<String, Variable> variables(CompilationUnitTree unit, Trees trees, MethodTree method) {
        Map<String, Variable> found = new LinkedHashMap<>();
        method.accept(new TreeScanner<Void, Void>() {
            private long line(Tree tree) {
                return unit.getLineMap().getLineNumber(trees.getSourcePositions().getStartPosition(unit, tree));
            }

            @Override
            public Void visitVariable(VariableTree tree, Void unused) {
                found.computeIfAbsent(tree.getName().toString(), n -> new Variable()).defs.add(line(tree));
                return super.visitVariable(tree, unused);
            }

            @Override
            public Void visitAssignment(AssignmentTree tree, Void unused) {
                Variable target = local(tree.getVariable());
                if (target == null) {
                    return super.visitAssignment(tree, unused);
                }
                target.defs.add(line(tree));
                return scan(tree.getExpression(), unused);
            }

            @Override
            public Void visitCompoundAssignment(CompoundAssignmentTree tree, Void unused) {
                Variable target = local(tree.getVariable());
                if (target != null) {
                    target.defs.add(line(tree));
                }
                return super.visitCompoundAssignment(tree, unused);
            }

            @Override
            public Void visitUnary(UnaryTree tree, Void unused) {
                Variable target = local(tree.getExpression());
                if (target != null && (tree.getKind().name().endsWith("INCREMENT")
                        || tree.getKind().name().endsWith("DECREMENT"))) {
                    target.defs.add(line(tree));
                }
                return super.visitUnary(tree, unused);
            }

            @Override
            public Void visitIdentifier(IdentifierTree tree, Void unused) {
                Variable used = local(tree);
                if (used != null) {
                    used.uses.add(line(tree));
                }
                return null;
            }

            private Variable local(ExpressionTree tree) {
                return tree instanceof IdentifierTree ? found.get(((IdentifierTree) tree).getName().toString()) : null;
            }
        }, null);
        return found;
    }

    private static Map<String, Set<Long>> coveredLines(Path report)
            throws IOException, ParserConfigurationException, SAXException {
        DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
        factory.setFeature("http://apache.org/xml/features/nonvalidating/load-external-dtd", false);
        factory.setFeature("http://xml.org/sax/features/external-general-entities", false);
        Map<String, Set<Long>> covered = new HashMap<>();
        NodeList files = factory.newDocumentBuilder().parse(report.toFile()).getElementsByTagName("sourcefile");
        for (int i = 0; i < files.getLength(); i++) {
            Element file = (Element) files.item(i);
            String key = ((Element) file.getParentNode()).getAttribute("name") + "/" + file.getAttribute("name");
            NodeList lines = file.getElementsByTagName("line");
            for (int j = 0; j < lines.getLength(); j++) {
                Element line = (Element) lines.item(j);
                if (Integer.parseInt(line.getAttribute("ci")) > 0) {
                    covered.computeIfAbsent(key, k -> new HashSet<>()).add(Long.parseLong(line.getAttribute("nr")));
                }
            }
        }
        return covered;
    }
}
