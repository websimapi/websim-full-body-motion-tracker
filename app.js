import { MotionTracker } from './tracker.js';
import { Scene3D } from './scene.js';

document.addEventListener('DOMContentLoaded', async () => {
    const webcamVideo = document.getElementById('webcam');
    const outputCanvas = document.getElementById('output-canvas');
    const startBtn = document.getElementById('startBtn');
    const stopBtn = document.getElementById('stopBtn');
    const statusMessage = document.getElementById('status-message');
    
    // Create 3D scene
    const scene3D = new Scene3D(document.body);
    scene3D.initialize();
    
    // Create motion tracker
    const motionTracker = new MotionTracker(webcamVideo, outputCanvas);
    
    // Set up callback for when tracking results are available
    motionTracker.setResultsCallback((results) => {
        scene3D.updateFromTracking(results);
    });
    
    // Initialize the tracker
    statusMessage.textContent = 'Loading models...';
    const initSuccess = await motionTracker.initialize();
    
    if (initSuccess) {
        statusMessage.textContent = 'Models loaded successfully. Click Start Tracking to begin.';
        startBtn.disabled = false;
    } else {
        statusMessage.textContent = 'Failed to load models. Please refresh the page and try again.';
    }
    
    // Set up event listeners for buttons
    startBtn.addEventListener('click', async () => {
        statusMessage.textContent = 'Starting camera...';
        const success = await motionTracker.start();
        
        if (success) {
            startBtn.disabled = true;
            stopBtn.disabled = false;
            statusMessage.textContent = 'Tracking is active. Move in front of the camera.';
        } else {
            statusMessage.textContent = 'Failed to start camera. Please check permissions and try again.';
        }
    });
    
    stopBtn.addEventListener('click', () => {
        motionTracker.stop();
        startBtn.disabled = false;
        stopBtn.disabled = true;
        statusMessage.textContent = 'Tracking stopped. Click Start Tracking to begin again.';
    });
    
    // Handle page visibility changes
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden' && motionTracker.isTracking) {
            motionTracker.stop();
            startBtn.disabled = false;
            stopBtn.disabled = true;
            statusMessage.textContent = 'Tracking paused because tab is inactive. Click Start Tracking to resume.';
        }
    });
});

