// Configuration settings for the motion tracker app

export const config = {
    // Webcam settings
    webcam: {
        width: 1280,
        height: 720,
        fps: 30
    },
    
    // MediaPipe Holistic settings
    holistic: {
        modelComplexity: 1,        // 0=Lite, 1=Full, 2=Heavy
        smoothLandmarks: true,
        enableSegmentation: false,
        refineFaceLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
    },
    
    // Three.js scene settings
    scene: {
        backgroundColor: 0x222222,
        cameraPosition: { x: 0, y: 1.5, z: 3 },
        
        // Visual settings
        showSkeleton: true,
        showFaceMesh: true,
        showHands: true,
        
        // Colors
        colors: {
            face: 0x4CAF50,       // Green
            leftHand: 0x2196F3,   // Blue
            rightHand: 0xF44336,  // Red
            body: 0xFFC107,       // Amber
            background: 0x222222  // Dark gray
        }
    }
};

