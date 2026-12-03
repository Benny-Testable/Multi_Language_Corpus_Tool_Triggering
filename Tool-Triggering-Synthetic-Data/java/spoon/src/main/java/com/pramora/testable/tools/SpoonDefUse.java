package com.pramora.testable.tools;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

import spoon.Launcher;
import spoon.reflect.code.CtFieldAccess;
import spoon.reflect.code.CtLocalVariable;
import spoon.reflect.code.CtVariableAccess;
import spoon.reflect.code.CtVariableWrite;
import spoon.reflect.declaration.CtMethod;
import spoon.reflect.declaration.CtParameter;
import spoon.reflect.visitor.filter.TypeFilter;

/** Counts definitions and uses of locals and parameters per method on the Spoon model. */
public final class SpoonDefUse {

    private SpoonDefUse() {
    }

    public static void main(String[] args) throws IOException {
        Launcher launcher = new Launcher();
        launcher.addInputResource(args[0]);
        launcher.getEnvironment().setNoClasspath(true);
        launcher.getEnvironment().setComplianceLevel(11);
        List<String> report = new ArrayList<>();
        int totalDefs = 0;
        int totalUses = 0;
        for (CtMethod<?> method : launcher.buildModel().getElements(new TypeFilter<>(CtMethod.class))) {
            int defs = method.getElements(new TypeFilter<>(CtParameter.class)).size()
                    + method.getElements(new TypeFilter<>(CtLocalVariable.class)).size();
            int uses = 0;
            for (CtVariableAccess<?> access : method.getElements(new TypeFilter<>(CtVariableAccess.class))) {
                if (access instanceof CtFieldAccess) {
                    continue;
                }
                if (access instanceof CtVariableWrite) {
                    defs++;
                } else {
                    uses++;
                }
            }
            totalDefs += defs;
            totalUses += uses;
            report.add(method.getDeclaringType().getQualifiedName() + "#" + method.getSignature()
                    + " defs=" + defs + " uses=" + uses);
        }
        if (totalDefs == 0 || totalUses == 0) {
            throw new IllegalStateException("no definitions or uses found under " + args[0]);
        }
        report.add("total defs=" + totalDefs + " uses=" + totalUses);
        Path out = Path.of(args[1]);
        Files.createDirectories(out.getParent());
        Files.write(out, report);
        System.out.println("spoon: " + report.get(report.size() - 1));
    }
}
