export type ValueProps = {
  data: number;
  children?: Value[];
  operation?: string;
  label?: string;
};

export class Value {
  data: number;
  prev: Value[];
  operation: string;
  label: string;
  grad: number;
  constructor({ data, children = [], operation = "", label = "" }: ValueProps) {
    this.data = data;
    this.prev = children;
    this.operation = operation;
    this.label = label;
  }

  add({ other, label }: { other: Value; label: string }): Value {
    return new Value({
      data: this.data + other.data,
      children: [this, other],
      operation: "+",
      label: label || this.label + " + " + other.label,
    });
  }

  multiply({ other, label }: { other: Value; label: string }): Value {
    return new Value({
      data: this.data * other.data,
      children: [this, other],
      operation: "*",
      label: label || this.label + " * " + other.label,
    });
  }

  toString(): string {
    return this.data.toString();
  }
}
