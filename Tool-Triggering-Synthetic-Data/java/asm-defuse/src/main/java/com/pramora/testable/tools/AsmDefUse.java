package com.pramora.testable.tools;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.BitSet;
import java.util.Deque;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import org.objectweb.asm.ClassReader;
import org.objectweb.asm.Opcodes;
import org.objectweb.asm.Type;
import org.objectweb.asm.tree.AbstractInsnNode;
import org.objectweb.asm.tree.ClassNode;
import org.objectweb.asm.tree.IincInsnNode;
import org.objectweb.asm.tree.MethodNode;
import org.objectweb.asm.tree.VarInsnNode;
import org.objectweb.asm.tree.analysis.Analyzer;
import org.objectweb.asm.tree.analysis.AnalyzerException;
import org.objectweb.asm.tree.analysis.BasicInterpreter;
import org.objectweb.asm.tree.analysis.BasicValue;

/** Counts bytecode definition-use pairs of local variables using reaching definitions. */
public final class AsmDefUse {

    private AsmDefUse() {
    }

    public static void main(String[] args) throws IOException, AnalyzerException {
        List<Path> classes;
        try (Stream<Path> files = Files.walk(Path.of(args[0]))) {
            classes = files.filter(p -> p.toString().endsWith(".class"))
                    .filter(p -> !p.toString().replace('\\', '/').contains("/testable/tools/"))
                    .sorted().collect(Collectors.toList());
        }
        List<String> report = new ArrayList<>();
        int total = 0;
        for (Path file : classes) {
            ClassNode node = new ClassNode();
            try (InputStream in = Files.newInputStream(file)) {
                new ClassReader(in).accept(node, 0);
            }
            for (MethodNode method : node.methods) {
                int pairs = pairs(node.name, method);
                total += pairs;
                report.add(node.name + "#" + method.name + method.desc + " du-pairs=" + pairs);
            }
        }
        if (total == 0) {
            throw new IllegalStateException("no definition-use pairs found under " + args[0]);
        }
        report.add("total classes=" + classes.size() + " du-pairs=" + total);
        Path out = Path.of(args[1]);
        Files.createDirectories(out.getParent());
        Files.write(out, report);
        System.out.println("asm-defuse: " + report.get(report.size() - 1));
    }

    private static int pairs(String owner, MethodNode method) throws AnalyzerException {
        int size = method.instructions.size();
        if (size == 0) {
            return 0;
        }
        List<List<Integer>> next = new ArrayList<>();
        for (int i = 0; i < size; i++) {
            next.add(new ArrayList<>());
        }
        new Analyzer<BasicValue>(new BasicInterpreter()) {
            @Override
            protected void newControlFlowEdge(int from, int to) {
                next.get(from).add(to);
            }

            @Override
            protected boolean newControlFlowExceptionEdge(int from, int to) {
                next.get(from).add(to);
                return true;
            }
        }.analyze(owner, method);

        // Each instruction state maps a local slot to the definitions that reach it.
        // Definition number "size" stands for "defined on entry" (this and parameters).
        List<Map<Integer, BitSet>> in = new ArrayList<>();
        for (int i = 0; i < size; i++) {
            in.add(null);
        }
        Map<Integer, BitSet> entry = new HashMap<>();
        int slot = 0;
        if ((method.access & Opcodes.ACC_STATIC) == 0) {
            entry.put(slot++, single(size));
        }
        for (Type argument : Type.getArgumentTypes(method.desc)) {
            entry.put(slot, single(size));
            slot += argument.getSize();
        }
        in.set(0, entry);
        Deque<Integer> work = new ArrayDeque<>();
        work.add(0);
        while (!work.isEmpty()) {
            int at = work.remove();
            Map<Integer, BitSet> out = new HashMap<>(in.get(at));
            Integer defined = definedSlot(method.instructions.get(at));
            if (defined != null) {
                out.put(defined, single(at));
            }
            for (int to : next.get(at)) {
                if (merge(in, to, out)) {
                    work.add(to);
                }
            }
        }
        int count = 0;
        for (int i = 0; i < size; i++) {
            Integer used = usedSlot(method.instructions.get(i));
            if (used != null && in.get(i) != null && in.get(i).containsKey(used)) {
                count += in.get(i).get(used).cardinality();
            }
        }
        return count;
    }

    private static BitSet single(int bit) {
        BitSet set = new BitSet();
        set.set(bit);
        return set;
    }

    private static boolean merge(List<Map<Integer, BitSet>> in, int to, Map<Integer, BitSet> from) {
        boolean changed = in.get(to) == null;
        if (changed) {
            in.set(to, new HashMap<>());
        }
        for (Map.Entry<Integer, BitSet> item : from.entrySet()) {
            BitSet target = in.get(to).computeIfAbsent(item.getKey(), key -> new BitSet());
            BitSet union = (BitSet) target.clone();
            union.or(item.getValue());
            if (!union.equals(target)) {
                target.or(item.getValue());
                changed = true;
            }
        }
        return changed;
    }

    private static Integer definedSlot(AbstractInsnNode insn) {
        if (insn instanceof IincInsnNode) {
            return ((IincInsnNode) insn).var;
        }
        int code = insn.getOpcode();
        return code >= Opcodes.ISTORE && code <= Opcodes.ASTORE ? ((VarInsnNode) insn).var : null;
    }

    private static Integer usedSlot(AbstractInsnNode insn) {
        if (insn instanceof IincInsnNode) {
            return ((IincInsnNode) insn).var;
        }
        int code = insn.getOpcode();
        return code >= Opcodes.ILOAD && code <= Opcodes.ALOAD ? ((VarInsnNode) insn).var : null;
    }
}
