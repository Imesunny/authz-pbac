import {
  Background,
  ConnectionMode,
  Edge,
  MarkerType,
  Node,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  addEdge,
  useEdgesState,
  useNodesState,
  useReactFlow,
} from "@xyflow/react";
import React, { useCallback, useEffect, useState } from "react";
import "@xyflow/react/dist/style.css";
import { FiMaximize2, FiZoomIn, FiZoomOut } from "react-icons/fi";
import InstanceNode from "./InstanceNode";
import StartNode from "./StartNode";
import { equipmentMap } from "../types";
import StartFlowModal from "./startFlowModal";

const nodeTypes = {
  start: StartNode,
  instance: InstanceNode,
};

interface Step {
  id: string;
  name: string;
  control?: string;
  controlName?: string;
  stepType?: string;
  state?: string;
  delayMinutes?: number;
  componentId?: keyof typeof equipmentMap;
}

interface WorkflowFlowProps {
  steps: Step[];
  onNodeSelected?: (nodeId: string) => void;
  mainControl: {
    label: string;
    componentId: string;
    id: string;
  };
  setMainControl: (control: {
    label: string;
    componentId: string;
    id: string;
  }) => void;
  isRunning?: boolean;
  workflowId?: string;
  style?: React.CSSProperties;
}

const initialNodes = [
  {
    id: "start",
    type: "start",
    position: { x: 250, y: 0 },
    data: { label: "Start Flow" },
    draggable: true,
  },
];

const WorkflowFlowComponent = ({
  steps = [],
  onNodeSelected,
  mainControl,
  setMainControl,
  isRunning = false,
  workflowId,
  style = {},
}: WorkflowFlowProps) => {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [isStartModalVisible, setIsStartModalVisible] = useState(false);

  const defaultViewport = { x: 100, y: 0, zoom: 0.1 };

  const getInitialNodes = (trigger: { label: string; componentId: string }) => [
    {
      id: "start",
      type: "start",
      position: { x: 250, y: 0 },
      data: { label: trigger.label, componentId: trigger.componentId },
      draggable: true,
    },
  ];

  const NODE_VERTICAL_SPACING = 130;
  const HORIZONTAL_POSITION = 220;

  useEffect(() => {
    if (!steps || !steps.length) {
      setNodes(getInitialNodes(mainControl));
      setEdges([]);
      return;
    }

    const newNodes: Node[] = [
      ...getInitialNodes(mainControl),
      ...steps.map((step, index) => ({
        id: step.id,
        type: "instance",
        position: {
          x: HORIZONTAL_POSITION,
          y: (index + 1) * NODE_VERTICAL_SPACING,
        },
        data: {
          label: step.name || `Step ${index + 1}`,
          subLabel: step?.componentId
            ? `${step.controlName} (${
                equipmentMap[step.componentId as keyof typeof equipmentMap]
              })`
            : "",
          componentId: step.componentId,
          isRunning: index === 1 && isRunning,
          controlId: step.control,
          workflowId: workflowId,
          stepType: step.stepType,
          delayMinutes: step.delayMinutes,
          state: step.state,
          indexId: index + 1,
        },
        draggable: true,
      })),
    ];

    const newEdges: Edge[] = [
      ...(steps.length > 0
        ? [
            {
              id: `start-${steps[0].id}`,
              source: "start",
              target: steps[0].id,
              type: "smoothstep",
              markerEnd: { type: MarkerType.ArrowClosed },
            },
          ]
        : []),
      ...steps.slice(0, -1).map((step, index) => ({
        id: `${step.id}-${steps[index + 1].id}`,
        source: step.id,
        target: steps[index + 1].id,
        type: "smoothstep",
        markerEnd: { type: MarkerType.ArrowClosed },
      })),
    ];

    setNodes(newNodes);
    setEdges(newEdges);
  }, [steps, mainControl]);

  const onConnect = useCallback(
    (params: any) => setEdges((eds) => addEdge(params, eds)),
    []
  );

  const { setViewport, zoomIn, zoomOut } = useReactFlow();

  const handleTransform = useCallback(() => {
    setViewport({ x: 0, y: 0, zoom: 1 }, { duration: 800 });
  }, [setViewport]);

  // Handle node selection
  // const onNodeClick = useCallback(
  //   (event: React.MouseEvent, node: Node) => {
  //     if (onNodeSelected && node.id !== "start") {
  //       if (node.id === "start") {
  //         setIsStartModalVisible(true);
  //         return;
  //       }

  //       onNodeSelected(node.id);
  //     }
  //   },
  //   [onNodeSelected]
  // );

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      if (node.id === "start") {
        setIsStartModalVisible(true);
        return;
      }

      if (onNodeSelected) {
        onNodeSelected(node.id);
      }
    },
    [onNodeSelected]
  );

  const handleStartFlowSubmit = (values: {
    id: string;
    label: string;
    componentId: string;
  }) => {
    setMainControl(values);
    setIsStartModalVisible(false);
  };

  useEffect(() => {
    setTimeout(() => {
      if (isRunning) {
        setViewport({ x: -100, y: 70, zoom: 1 }, { duration: 800 });
      } else {
        setViewport(
          { x: 0, y: HORIZONTAL_POSITION, zoom: 1.3 },
          { duration: 800 }
        );
      }
    }, 500);
  }, []);

  return (
    <div style={{ height: "100%", ...style }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onConnect={onConnect}
        fitView
        minZoom={0.1}
        maxZoom={2}
        attributionPosition="bottom-left"
        connectionMode={ConnectionMode.Strict}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        defaultViewport={defaultViewport}
      >
        <Panel position="top-right" className="workflow-controls">
          <button
            className="workflow-control-btn"
            onClick={() => zoomIn({ duration: 800 })}
          >
            <FiZoomIn size={16} />
          </button>
          <button
            className="workflow-control-btn"
            onClick={() => zoomOut({ duration: 800 })}
          >
            <FiZoomOut size={16} />
          </button>
          <button className="workflow-control-btn" onClick={handleTransform}>
            <FiMaximize2 size={16} />
          </button>
        </Panel>
        <Background />
      </ReactFlow>
      <StartFlowModal
        isVisible={!isRunning && isStartModalVisible}
        onClose={() => setIsStartModalVisible(false)}
        onSubmit={handleStartFlowSubmit}
        mainControl={mainControl}
      />
    </div>
  );
};

// Wrap with ReactFlowProvider
const WorkflowFlow = (props: WorkflowFlowProps) => (
  <ReactFlowProvider>
    <WorkflowFlowComponent {...props} />
  </ReactFlowProvider>
);

export default WorkflowFlow;
