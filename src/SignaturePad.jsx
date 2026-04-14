import { useEffect, useRef } from "react";

function resetSignaturePadVisuals(context, strokeColor) {
  context.lineJoin = "round";
  context.lineCap = "round";
  context.strokeStyle = strokeColor;
  context.lineWidth = 3;
}

function getPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height
  };
}

export function clearSignatureCanvas(canvas, strokeColor = "#f8fafc") {
  if (!canvas) {
    return;
  }

  const context = canvas.getContext("2d");
  context.clearRect(0, 0, canvas.width, canvas.height);
  resetSignaturePadVisuals(context, strokeColor);
}

export default function SignaturePad({ canvasRef, onInkChange, strokeColor }) {
  const hasInitialized = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return undefined;
    }

    const context = canvas.getContext("2d");
    resetSignaturePadVisuals(context, strokeColor);

    if (!hasInitialized.current) {
      clearSignatureCanvas(canvas, strokeColor);
      onInkChange(false);
      hasInitialized.current = true;
    }

    let isDrawing = false;

    function handlePointerDown(event) {
      isDrawing = true;
      canvas.setPointerCapture(event.pointerId);
      const point = getPoint(canvas, event);
      context.beginPath();
      context.moveTo(point.x, point.y);
      event.preventDefault();
    }

    function handlePointerMove(event) {
      if (!isDrawing) {
        return;
      }

      const point = getPoint(canvas, event);
      context.lineTo(point.x, point.y);
      context.stroke();
      onInkChange(true);
      event.preventDefault();
    }

    function handlePointerUp(event) {
      if (!isDrawing) {
        return;
      }

      handlePointerMove(event);
      context.closePath();
      isDrawing = false;
      if (canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
      event.preventDefault();
    }

    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerup", handlePointerUp);
    canvas.addEventListener("pointerleave", handlePointerUp);

    return () => {
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerup", handlePointerUp);
      canvas.removeEventListener("pointerleave", handlePointerUp);
    };
  }, [canvasRef, onInkChange, strokeColor]);

  return (
    <div className="signature-surface">
      <canvas
        ref={canvasRef}
        className="signature-canvas"
        width="900"
        height="280"
      />
    </div>
  );
}
