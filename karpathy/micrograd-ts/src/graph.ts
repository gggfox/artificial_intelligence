import chalk from "chalk";
import { Value } from "./Value.js";

/**
 * Recursively collect all nodes and edges in the computation graph.
 * Direct port of the Python trace() function.
 */
export function trace(root: Value): {
  nodes: Set<Value>;
  edges: Set<[Value, Value]>;
} {
  const nodes = new Set<Value>();
  const edges = new Set<[Value, Value]>();

  function build(v: Value): void {
    if (nodes.has(v)) return;
    nodes.add(v);
    for (const child of v.prev) {
      edges.add([child, v]);
      build(child);
    }
  }

  build(root);
  return { nodes, edges };
}

// ── drawGraph helpers ──────────────────────────────────────────────

function nodeLabel(v: Value): string {
  const label = v.label ? chalk.blue(v.label + " | ") : "";
  const data = "data " + v.data.toFixed(4);
  if (v.operation) {
    const opTag = chalk.magenta("[" + v.operation + "]");
    return label + data + " " + opTag;
  }
  return label + data;
}

function getConnector(isRoot: boolean, isLast: boolean): string {
  if (isRoot) return "  ";
  if (isLast) return "└── ";
  return "├── ";
}

function getChildPrefix(
  isRoot: boolean,
  isLast: boolean,
  prefix: string
): string {
  if (isRoot) return "  ";
  if (isLast) return prefix + "    ";
  return prefix + "│   ";
}

function walkTree(
  v: Value,
  prefix: string,
  isLast: boolean,
  isRoot: boolean
): void {
  const connector = getConnector(isRoot, isLast);
  const line = prefix + connector + nodeLabel(v);
  console.log(line);

  const childPrefix = getChildPrefix(isRoot, isLast, prefix);
  v.prev.forEach((child, i) => {
    walkTree(child, childPrefix, i === v.prev.length - 1, false);
  });
}

/**
 * Render an ASCII tree of the computation graph rooted at `root`.
 *
 * Example output:
 *   data 4.0000 [+]
 *   ├── data 10.0000
 *   └── data -6.0000 [*]
 *       ├── data -3.0000
 *       └── data 2.0000
 */
export function drawGraph(root: Value): void {
  console.log(chalk.yellow("\n  Computation Graph"));
  console.log(chalk.yellow("  ─────────────────\n"));
  walkTree(root, "", true, true);
  console.log();
}

// ── printTrace helpers ─────────────────────────────────────────────

function topoSort(root: Value): Value[] {
  const visited = new Set<Value>();
  const order: Value[] = [];

  function visit(v: Value): void {
    if (visited.has(v)) return;
    visited.add(v);
    for (const child of v.prev) {
      visit(child);
    }
    order.push(v);
  }

  visit(root);
  return order;
}

function formatStep(v: Value, index: number): string {
  const step = "[" + (index + 1) + "]";
  const tag = v.label ? chalk.blue(" (" + v.label + ")") : "";
  if (v.operation && v.prev.length >= 2) {
    const lhsLabel = v.prev[0].label || v.prev[0].data.toFixed(4);
    const rhsLabel = v.prev[1].label || v.prev[1].data.toFixed(4);
    const result = v.data.toFixed(4);
    return (
      "    " +
      step +
      " " +
      lhsLabel +
      " " +
      v.operation +
      " " +
      rhsLabel +
      " = " +
      result +
      tag
    );
  }
  if (v.operation && v.prev.length === 1) {
    const operandLabel = v.prev[0].label || v.prev[0].data.toFixed(4);
    const result = v.data.toFixed(4);
    return (
      "    " +
      step +
      " " +
      v.operation +
      "(" +
      operandLabel +
      ") = " +
      result +
      tag
    );
  }
  return "    " + step + " " + v.data.toFixed(4) + tag;
}

/**
 * Print a step-by-step trace of every operation that produced `root`.
 * Uses topological sort so leaves come first and the final result is last.
 *
 * Example output:
 *   Trace for Value: 4.0000
 *   ────────────────────────
 *     [1] -3.0000
 *     [2] 2.0000
 *     [3] -3.0000 * 2.0000 = -6.0000
 *     [4] 10.0000
 *     [5] -6.0000 + 10.0000 = 4.0000
 */
export function printTrace(root: Value): void {
  const order = topoSort(root);

  const labelSuffix = root.label ? " (" + root.label + ")" : "";
  const header = "Trace for Value: " + root.data.toFixed(4) + labelSuffix;
  console.log(chalk.cyan("\n  " + header));
  console.log(chalk.cyan("  " + "─".repeat(header.length) + "\n"));

  order.forEach((v, i) => {
    console.log(chalk.green(formatStep(v, i)));
  });

  console.log();
}
