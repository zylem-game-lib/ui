import { type JSX, splitProps } from 'solid-js';
import { Viewport, type ViewportPoint, type ViewportProps } from '../Viewport/Viewport';

export interface GraphCanvasProps extends ViewportProps {
  /** SVG elements drawn under the nodes, in the same source coordinates. */
  links?: JSX.Element;
}

/** A pannable board. The host supplies the nodes and computes their connections. */
export function GraphCanvas(props: GraphCanvasProps) {
  const [local, viewport] = splitProps(props, ['links', 'children', 'class']);
  return (
    <Viewport
      {...viewport}
      class={local.class ? `zylem-graph ${local.class}` : 'zylem-graph'}
      aria-label={props['aria-label'] ?? 'Graph'}
    >
      <svg class="zylem-graph-links" aria-hidden="true" width={props.width} height={props.height}>
        {local.links}
      </svg>
      {local.children}
    </Viewport>
  );
}

export interface GraphNodeProps extends ViewportPoint {
  children: JSX.Element;
  class?: string;
}

/** Center the supplied control at a point on a GraphCanvas. */
export function GraphNode(props: GraphNodeProps) {
  return (
    <div
      class={props.class ? `zylem-graph-node ${props.class}` : 'zylem-graph-node'}
      style={{ left: `${props.x}px`, top: `${props.y}px` }}
      data-viewport-interactive=""
    >
      {props.children}
    </div>
  );
}
