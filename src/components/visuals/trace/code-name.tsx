import { Fragment } from "react";

const BREAKS = /(?<=[a-z\d])(?=[A-Z]|\((?!\)))|(?<=[(.,:<_])(?![\d:)]|$)/;

/** A code name that may break between its words: `PaymentProvider`, `charge(amount)`, `order.total`. */
export function CodeName({ children }: { children: string }) {
  return children.split(BREAKS).map((part, index) => (
    <Fragment key={index}>
      {index > 0 && <wbr />}
      {part}
    </Fragment>
  ));
}
