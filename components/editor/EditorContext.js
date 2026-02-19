"use client";

import { createContext, useContext, useReducer, useCallback, useRef } from "react";

const EditorContext = createContext(null);

const LAYER_TYPES = [
  { id: "video", label: "Video", icon: "video", locked: true, visible: true },
  { id: "background", label: "Background", icon: "bg", locked: false, visible: true },
  { id: "frame", label: "Frame", icon: "frame", locked: false, visible: true },
  { id: "tilt", label: "3D Tilt", icon: "tilt", locked: false, visible: false },
  { id: "crop", label: "Crop", icon: "crop", locked: false, visible: false },
  { id: "cursor", label: "Cursor", icon: "cursor", locked: false, visible: true },
  { id: "zoom", label: "Zoom", icon: "zoom", locked: false, visible: false },
  { id: "blur", label: "Blur Region", icon: "blur", locked: false, visible: false },
  { id: "highlight", label: "Highlight", icon: "highlight", locked: false, visible: false },
  { id: "spotlight", label: "Spotlight", icon: "spotlight", locked: false, visible: false },
  { id: "captions", label: "Captions", icon: "captions", locked: false, visible: false },
];

function getInitialState(blueprint) {
  return {
    selectedLayer: "background",
    layers: LAYER_TYPES.map((l) => ({ ...l })),
    blueprint: blueprint || null,
    currentFrame: 0,
    isPlaying: false,
    duration: blueprint?.metadata?.duration || 30000,
    fps: blueprint?.metadata?.fps || 30,
    undoStack: [],
    redoStack: [],
    isDirty: false,
  };
}

function editorReducer(state, action) {
  switch (action.type) {
    case "SELECT_LAYER":
      return { ...state, selectedLayer: action.payload };

    case "TOGGLE_LAYER_VISIBILITY": {
      const layers = state.layers.map((l) =>
        l.id === action.payload ? { ...l, visible: !l.visible } : l
      );
      return { ...state, layers };
    }

    case "TOGGLE_LAYER_LOCK": {
      const layers = state.layers.map((l) =>
        l.id === action.payload ? { ...l, locked: !l.locked } : l
      );
      return { ...state, layers };
    }

    case "SET_BLUEPRINT": {
      return {
        ...state,
        blueprint: action.payload,
        isDirty: true,
        undoStack: [...state.undoStack, state.blueprint],
        redoStack: [],
      };
    }

    case "SET_BLUEPRINT_SILENT": {
      return {
        ...state,
        blueprint: action.payload,
      };
    }

    case "UPDATE_GLOBAL_STYLE": {
      const newBlueprint = {
        ...state.blueprint,
        globalStyle: {
          ...state.blueprint?.globalStyle,
          ...action.payload,
        },
      };
      return {
        ...state,
        blueprint: newBlueprint,
        isDirty: true,
        undoStack: [...state.undoStack, state.blueprint],
        redoStack: [],
      };
    }

    case "UPDATE_BLUEPRINT_FIELD": {
      const newBlueprint = {
        ...state.blueprint,
        [action.payload.field]: action.payload.value,
      };
      return {
        ...state,
        blueprint: newBlueprint,
        isDirty: true,
        undoStack: [...state.undoStack, state.blueprint],
        redoStack: [],
      };
    }

    case "SET_CURRENT_FRAME":
      return { ...state, currentFrame: action.payload };

    case "SET_PLAYING":
      return { ...state, isPlaying: action.payload };

    case "UNDO": {
      if (state.undoStack.length === 0) return state;
      const prev = state.undoStack[state.undoStack.length - 1];
      return {
        ...state,
        blueprint: prev,
        undoStack: state.undoStack.slice(0, -1),
        redoStack: [...state.redoStack, state.blueprint],
        isDirty: true,
      };
    }

    case "REDO": {
      if (state.redoStack.length === 0) return state;
      const next = state.redoStack[state.redoStack.length - 1];
      return {
        ...state,
        blueprint: next,
        redoStack: state.redoStack.slice(0, -1),
        undoStack: [...state.undoStack, state.blueprint],
        isDirty: true,
      };
    }

    case "MARK_SAVED":
      return { ...state, isDirty: false };

    default:
      return state;
  }
}

export function EditorProvider({ children, blueprint, events, videoSrc, projectId }) {
  const [state, dispatch] = useReducer(editorReducer, blueprint, getInitialState);
  const playerRef = useRef(null);

  const selectLayer = useCallback((id) => {
    dispatch({ type: "SELECT_LAYER", payload: id });
  }, []);

  const toggleLayerVisibility = useCallback((id) => {
    dispatch({ type: "TOGGLE_LAYER_VISIBILITY", payload: id });
  }, []);

  const toggleLayerLock = useCallback((id) => {
    dispatch({ type: "TOGGLE_LAYER_LOCK", payload: id });
  }, []);

  const updateGlobalStyle = useCallback((updates) => {
    dispatch({ type: "UPDATE_GLOBAL_STYLE", payload: updates });
  }, []);

  const updateBlueprintField = useCallback((field, value) => {
    dispatch({ type: "UPDATE_BLUEPRINT_FIELD", payload: { field, value } });
  }, []);

  const setBlueprint = useCallback((bp) => {
    dispatch({ type: "SET_BLUEPRINT", payload: bp });
  }, []);

  const setCurrentFrame = useCallback((frame) => {
    dispatch({ type: "SET_CURRENT_FRAME", payload: frame });
  }, []);

  const setPlaying = useCallback((playing) => {
    dispatch({ type: "SET_PLAYING", payload: playing });
  }, []);

  const undo = useCallback(() => {
    dispatch({ type: "UNDO" });
  }, []);

  const redo = useCallback(() => {
    dispatch({ type: "REDO" });
  }, []);

  const markSaved = useCallback(() => {
    dispatch({ type: "MARK_SAVED" });
  }, []);

  const value = {
    ...state,
    events,
    videoSrc,
    projectId,
    playerRef,
    selectLayer,
    toggleLayerVisibility,
    toggleLayerLock,
    updateGlobalStyle,
    updateBlueprintField,
    setBlueprint,
    setCurrentFrame,
    setPlaying,
    undo,
    redo,
    markSaved,
  };

  return (
    <EditorContext.Provider value={value}>
      {children}
    </EditorContext.Provider>
  );
}

export function useEditor() {
  const ctx = useContext(EditorContext);
  if (!ctx) throw new Error("useEditor must be used within EditorProvider");
  return ctx;
}

export { LAYER_TYPES };
