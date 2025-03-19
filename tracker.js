import { Holistic } from 'holistic';
import { drawConnectors, drawLandmarks } from 'drawing-utils';
import { config } from './config.js';

class MotionTracker {
    constructor(videoElement, canvasElement) {
        this.video = videoElement;
        this.canvas = canvasElement;
        this.ctx = this.canvas.getContext('2d');
        this.isTracking = false;
        this.holistic = null;
        this.camera = null;
        this.results = null;
        
        // Callback for when new data is available
        this.onResultsCallback = null;
    }
    
    async initialize() {
        try {
            // Initialize the Holistic model
            this.holistic = new window.Holistic({
                locateFile: (file) => {
                    return `https://cdn.jsdelivr.net/npm/@mediapipe/holistic@0.5.1635989137/${file}`;
                }
            });
            
            // Configure the model with settings from config
            this.holistic.setOptions(config.holistic);
            
            // Set up the callback function when results are available
            this.holistic.onResults((results) => {
                this.results = results;
                this.drawResults();
                
                // Call the callback if set
                if (this.onResultsCallback) {
                    this.onResultsCallback(results);
                }
            });
            
            // Initialize the camera with the video element
            this.camera = new (function(video, options) {
                this.video = video;
                this.options = options;
                this.onFrame = options.onFrame;
                this.width = options.width;
                this.height = options.height;
                this.fps = options.fps;
                
                this.start = async function() {
                    // implement start logic here
                }
                
                this.stop = function() {
                    // implement stop logic here
                }
            })(this.video, {
                onFrame: async () => {
                    if (this.isTracking) {
                        await this.holistic.send({ image: this.video });
                    }
                },
                width: config.webcam.width,
                height: config.webcam.height,
                fps: config.webcam.fps
            });
            
            return true;
        } catch (error) {
            console.error('Error initializing tracker:', error);
            return false;
        }
    }
    
    setResultsCallback(callback) {
        this.onResultsCallback = callback;
    }
    
    async start() {
        if (!this.camera) {
            return false;
        }
        
        try {
            this.isTracking = true;
            await this.camera.start();
            this.resizeCanvas();
            return true;
        } catch (error) {
            console.error('Error starting camera:', error);
            this.isTracking = false;
            return false;
        }
    }
    
    stop() {
        this.isTracking = false;
        if (this.camera) {
            this.camera.stop();
        }
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    resizeCanvas() {
        this.canvas.width = this.video.videoWidth;
        this.canvas.height = this.video.videoHeight;
    }
    
    drawResults() {
        if (!this.results) return;
        
        // Clear the canvas before drawing new results
        this.ctx.save();
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw the camera feed as background
        this.ctx.drawImage(this.results.image, 0, 0, this.canvas.width, this.canvas.height);
        
        // Draw face landmarks
        if (this.results.faceLandmarks) {
            drawConnectors(this.ctx, this.results.faceLandmarks, window.Holistic.FACEMESH_TESSELATION, 
                { color: '#C0C0C070', lineWidth: 1 });
            drawConnectors(this.ctx, this.results.faceLandmarks, window.Holistic.FACEMESH_RIGHT_EYE, 
                { color: '#30FF30', lineWidth: 1 });
            drawConnectors(this.ctx, this.results.faceLandmarks, window.Holistic.FACEMESH_LEFT_EYE, 
                { color: '#30FF30', lineWidth: 1 });
            drawConnectors(this.ctx, this.results.faceLandmarks, window.Holistic.FACEMESH_RIGHT_EYEBROW, 
                { color: '#30FF30', lineWidth: 1 });
            drawConnectors(this.ctx, this.results.faceLandmarks, window.Holistic.FACEMESH_LEFT_EYEBROW, 
                { color: '#30FF30', lineWidth: 1 });
            drawConnectors(this.ctx, this.results.faceLandmarks, window.Holistic.FACEMESH_FACE_OVAL, 
                { color: '#E0E0E0', lineWidth: 2 });
            drawConnectors(this.ctx, this.results.faceLandmarks, window.Holistic.FACEMESH_LIPS, 
                { color: '#E0E0E0', lineWidth: 1 });
        }
        
        // Draw pose landmarks
        if (this.results.poseLandmarks) {
            drawConnectors(this.ctx, this.results.poseLandmarks, window.Holistic.POSE_CONNECTIONS,
                { color: '#FFA500', lineWidth: 2 });
            drawLandmarks(this.ctx, this.results.poseLandmarks,
                { color: '#FF0000', lineWidth: 1, radius: 2 });
        }
        
        // Draw hand landmarks
        if (this.results.leftHandLandmarks) {
            drawConnectors(this.ctx, this.results.leftHandLandmarks, window.Holistic.HAND_CONNECTIONS,
                { color: '#2196F3', lineWidth: 2 });
            drawLandmarks(this.ctx, this.results.leftHandLandmarks,
                { color: '#9999FF', fillColor: '#3377FF', lineWidth: 1, radius: 3 });
        }
        if (this.results.rightHandLandmarks) {
            drawConnectors(this.ctx, this.results.rightHandLandmarks, window.Holistic.HAND_CONNECTIONS,
                { color: '#F44336', lineWidth: 2 });
            drawLandmarks(this.ctx, this.results.rightHandLandmarks,
                { color: '#FF9999', fillColor: '#FF3333', lineWidth: 1, radius: 3 });
        }
        
        this.ctx.restore();
    }
}

export { MotionTracker };