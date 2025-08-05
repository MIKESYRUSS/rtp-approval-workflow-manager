import { useRef, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { PenTool, Eraser, Smartphone } from "lucide-react";

interface SignatureCanvasProps {
  onSignatureChange: (signature: string) => void;
  width?: number;
  height?: number;
  disabled?: boolean;
}

export function SignatureCanvas({ 
  onSignatureChange, 
  width = 400, 
  height = 150, 
  disabled = false 
}: SignatureCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    // Detect touch capability
    const isTouchCapable = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    setIsTouchDevice(isTouchCapable);

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size
    canvas.width = width;
    canvas.height = height;

    // Set drawing styles optimized for touch/finger input
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = isTouchCapable ? 4 : 2; // Thicker lines for finger drawing
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = isTouchCapable ? "#000000" : "transparent";
    ctx.shadowBlur = isTouchCapable ? 1 : 0; // Slight shadow for better visibility on touch

    // Fill with white background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
  }, [width, height]);

  // Get coordinates from mouse or touch event
  const getEventCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    
    // Handle touch events
    if ('touches' in e) {
      const touch = e.touches[0] || e.changedTouches[0];
      return {
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top
      };
    }
    
    // Handle mouse events
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (disabled) return;
    
    // Prevent scrolling on touch devices
    if ('touches' in e) {
      e.preventDefault();
    }
    
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;

    const { x, y } = getEventCoordinates(e);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || disabled) return;

    // Prevent scrolling on touch devices
    if ('touches' in e) {
      e.preventDefault();
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const { x, y } = getEventCoordinates(e);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.lineTo(x, y);
    ctx.stroke();
    
    setHasSignature(true);
  };

  const stopDrawing = (e?: React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    
    // Prevent scrolling on touch devices
    if (e && 'touches' in e) {
      e.preventDefault();
    }
    
    setIsDrawing(false);
    
    // Convert canvas to base64
    const canvas = canvasRef.current;
    if (canvas && hasSignature) {
      const signature = canvas.toDataURL("image/png");
      onSignatureChange(signature);
    }
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    
    setHasSignature(false);
    onSignatureChange("");
  };

  return (
    <div className="space-y-2">
      <canvas
        ref={canvasRef}
        className={`border-2 border-dashed rounded-lg touch-none select-none transition-all duration-200 ${
          disabled 
            ? 'bg-gray-100 cursor-not-allowed' 
            : isTouchDevice 
              ? 'bg-white hover:border-primary active:border-blue-500 cursor-pointer shadow-sm hover:shadow-md' 
              : 'bg-white hover:border-primary cursor-crosshair'
        } ${isDrawing && isTouchDevice ? 'border-blue-500 shadow-lg' : ''}`}
        style={{ 
          touchAction: 'none', // Prevent default touch behaviors
          WebkitTouchCallout: 'none', // Disable iOS callout
          WebkitUserSelect: 'none', // Disable iOS text selection
          userSelect: 'none'
        }}
        // Mouse events
        onMouseDown={(e) => startDrawing(e)}
        onMouseMove={(e) => draw(e)}
        onMouseUp={(e) => stopDrawing(e)}
        onMouseLeave={(e) => stopDrawing(e)}
        // Touch events for finger input
        onTouchStart={(e) => startDrawing(e)}
        onTouchMove={(e) => draw(e)}
        onTouchEnd={(e) => stopDrawing(e)}
        onTouchCancel={(e) => stopDrawing(e)}
      />
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          {isTouchDevice ? (
            <>
              <Smartphone className="w-4 h-4 text-blue-500" />
              <span className="font-medium text-blue-600">
                Sign with your finger on the touch screen
              </span>
            </>
          ) : (
            <>
              <PenTool className="w-4 h-4" />
              <span>Sign with your mouse or touch device</span>
            </>
          )}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={clearSignature}
          disabled={disabled || !hasSignature}
          className="text-gray-500 hover:text-gray-700"
        >
          <Eraser className="w-4 h-4 mr-1" />
          Clear
        </Button>
      </div>
    </div>
  );
}
