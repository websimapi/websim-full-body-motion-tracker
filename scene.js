import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { config } from './config.js';

class Scene3D {
    constructor(container) {
        this.container = container;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        
        // Skeleton meshes
        this.body = {
            joints: {},
            connections: []
        };
        
        this.face = {
            mesh: null,
            landmarks: []
        };
        
        this.leftHand = {
            joints: {},
            connections: []
        };
        
        this.rightHand = {
            joints: {},
            connections: []
        };
        
        this.initialized = false;
    }
    
    initialize() {
        // Create scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(config.scene.backgroundColor);
        
        // Create camera
        const { width, height } = this.container.getBoundingClientRect();
        this.camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
        this.camera.position.set(
            config.scene.cameraPosition.x,
            config.scene.cameraPosition.y,
            config.scene.cameraPosition.z
        );
        
        // Create renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.container.appendChild(this.renderer.domElement);
        
        // Add controls
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        
        // Add lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);
        
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(0, 10, 10);
        this.scene.add(directionalLight);
        
        // Add grid for reference
        const gridHelper = new THREE.GridHelper(10, 10, 0x555555, 0x333333);
        this.scene.add(gridHelper);
        
        // Create initial skeleton structure
        this.createSkeletonStructure();
        
        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
        
        this.initialized = true;
        this.animate();
    }
    
    createSkeletonStructure() {
        // Create materials
        const bodyMaterial = new THREE.MeshBasicMaterial({ color: config.scene.colors.body });
        const faceMaterial = new THREE.MeshBasicMaterial({ 
            color: config.scene.colors.face, 
            wireframe: true,
            transparent: true,
            opacity: 0.5
        });
        const leftHandMaterial = new THREE.MeshBasicMaterial({ color: config.scene.colors.leftHand });
        const rightHandMaterial = new THREE.MeshBasicMaterial({ color: config.scene.colors.rightHand });
        
        // Create joint geometry (small sphere)
        const jointGeometry = new THREE.SphereGeometry(0.02, 8, 8);
        
        // Create body joints
        for (let i = 0; i < 33; i++) {
            const joint = new THREE.Mesh(jointGeometry, bodyMaterial);
            joint.visible = false;
            this.scene.add(joint);
            this.body.joints[i] = joint;
        }
        
        // Create hand joints (21 landmarks per hand)
        for (let i = 0; i < 21; i++) {
            // Left hand
            const leftJoint = new THREE.Mesh(jointGeometry, leftHandMaterial);
            leftJoint.visible = false;
            this.scene.add(leftJoint);
            this.leftHand.joints[i] = leftJoint;
            
            // Right hand
            const rightJoint = new THREE.Mesh(jointGeometry, rightHandMaterial);
            rightJoint.visible = false;
            this.scene.add(rightJoint);
            this.rightHand.joints[i] = rightJoint;
        }
        
        // Create connections for body
        const lineMaterial = new THREE.LineBasicMaterial({ color: config.scene.colors.body });
        
        // Define connections for body (POSE_CONNECTIONS)
        const bodyConnections = [
            [0, 1], [1, 2], [2, 3], [3, 7], [0, 4], [4, 5], [5, 6], [6, 8],
            [9, 10], [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
            [0, 11], [0, 12], [11, 23], [12, 24], [23, 24],
            [23, 25], [25, 27], [27, 29], [29, 31],
            [24, 26], [26, 28], [28, 30], [30, 32]
        ];
        
        bodyConnections.forEach(() => {
            const geometry = new THREE.BufferGeometry();
            const line = new THREE.Line(geometry, lineMaterial);
            line.visible = false;
            this.scene.add(line);
            this.body.connections.push(line);
        });
        
        // Create hand connections
        const leftHandMaterialLine = new THREE.LineBasicMaterial({ color: config.scene.colors.leftHand });
        const rightHandMaterialLine = new THREE.LineBasicMaterial({ color: config.scene.colors.rightHand });
        
        // Define connections for hands (HAND_CONNECTIONS)
        const handConnections = [
            [0, 1], [1, 2], [2, 3], [3, 4],            // Thumb
            [0, 5], [5, 6], [6, 7], [7, 8],            // Index finger
            [0, 9], [9, 10], [10, 11], [11, 12],       // Middle finger
            [0, 13], [13, 14], [14, 15], [15, 16],     // Ring finger
            [0, 17], [17, 18], [18, 19], [19, 20],     // Pinky
            [5, 9], [9, 13], [13, 17]                  // Palm
        ];
        
        // Left hand connections
        handConnections.forEach(() => {
            const geometry = new THREE.BufferGeometry();
            const line = new THREE.Line(geometry, leftHandMaterialLine);
            line.visible = false;
            this.scene.add(line);
            this.leftHand.connections.push(line);
        });
        
        // Right hand connections
        handConnections.forEach(() => {
            const geometry = new THREE.BufferGeometry();
            const line = new THREE.Line(geometry, rightHandMaterialLine);
            line.visible = false;
            this.scene.add(line);
            this.rightHand.connections.push(line);
        });
        
        // Create face mesh
        // We'll use a basic mesh for the face to start
        const faceGeometry = new THREE.BufferGeometry();
        this.face.mesh = new THREE.Mesh(faceGeometry, faceMaterial);
        this.face.mesh.visible = false;
        this.scene.add(this.face.mesh);
    }
    
    onWindowResize() {
        if (!this.initialized) return;
        
        const { width, height } = this.container.getBoundingClientRect();
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }
    
    updateFromTracking(results) {
        if (!this.initialized || !results) return;
        
        // Update body pose
        if (results.poseLandmarks && config.scene.showSkeleton) {
            // Convert from MediaPipe coordinates to Three.js coordinates
            // MediaPipe: (0,0) is top-left, y-down, z-forward, all normalized 0-1
            // Three.js: (0,0,0) is center, y-up, z-backward
            results.poseLandmarks.forEach((landmark, i) => {
                if (this.body.joints[i]) {
                    this.body.joints[i].position.x = (landmark.x - 0.5) * 2;
                    this.body.joints[i].position.y = -(landmark.y - 0.5) * 2;
                    this.body.joints[i].position.z = -landmark.z * 2;
                    this.body.joints[i].visible = landmark.visibility > 0.5;
                }
            });
            
            // Update body connections
            const bodyConnections = [
                [0, 1], [1, 2], [2, 3], [3, 7], [0, 4], [4, 5], [5, 6], [6, 8],
                [9, 10], [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
                [0, 11], [0, 12], [11, 23], [12, 24], [23, 24],
                [23, 25], [25, 27], [27, 29], [29, 31],
                [24, 26], [26, 28], [28, 30], [30, 32]
            ];
            
            bodyConnections.forEach((connection, i) => {
                const [startIdx, endIdx] = connection;
                const startLandmark = results.poseLandmarks[startIdx];
                const endLandmark = results.poseLandmarks[endIdx];
                
                if (startLandmark && endLandmark && 
                    startLandmark.visibility > 0.5 && endLandmark.visibility > 0.5) {
                    
                    const line = this.body.connections[i];
                    const positions = new Float32Array([
                        (startLandmark.x - 0.5) * 2, -(startLandmark.y - 0.5) * 2, -startLandmark.z * 2,
                        (endLandmark.x - 0.5) * 2, -(endLandmark.y - 0.5) * 2, -endLandmark.z * 2
                    ]);
                    
                    line.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
                    line.geometry.attributes.position.needsUpdate = true;
                    line.visible = true;
                } else if (this.body.connections[i]) {
                    this.body.connections[i].visible = false;
                }
            });
        } else {
            // Hide body if not visible
            Object.values(this.body.joints).forEach(joint => joint.visible = false);
            this.body.connections.forEach(line => line.visible = false);
        }
        
        // Update left hand
        if (results.leftHandLandmarks && config.scene.showHands) {
            results.leftHandLandmarks.forEach((landmark, i) => {
                if (this.leftHand.joints[i]) {
                    // Offset hand position to place it relative to the body
                    this.leftHand.joints[i].position.x = (landmark.x - 0.5) * 2;
                    this.leftHand.joints[i].position.y = -(landmark.y - 0.5) * 2;
                    this.leftHand.joints[i].position.z = -landmark.z * 2;
                    this.leftHand.joints[i].visible = true;
                }
            });
            
            // Update left hand connections
            const handConnections = [
                [0, 1], [1, 2], [2, 3], [3, 4],            // Thumb
                [0, 5], [5, 6], [6, 7], [7, 8],            // Index finger
                [0, 9], [9, 10], [10, 11], [11, 12],       // Middle finger
                [0, 13], [13, 14], [14, 15], [15, 16],     // Ring finger
                [0, 17], [17, 18], [18, 19], [19, 20],     // Pinky
                [5, 9], [9, 13], [13, 17]                  // Palm
            ];
            
            handConnections.forEach((connection, i) => {
                const [startIdx, endIdx] = connection;
                const startLandmark = results.leftHandLandmarks[startIdx];
                const endLandmark = results.leftHandLandmarks[endIdx];
                
                if (startLandmark && endLandmark) {
                    const line = this.leftHand.connections[i];
                    const positions = new Float32Array([
                        (startLandmark.x - 0.5) * 2, -(startLandmark.y - 0.5) * 2, -startLandmark.z * 2,
                        (endLandmark.x - 0.5) * 2, -(endLandmark.y - 0.5) * 2, -endLandmark.z * 2
                    ]);
                    
                    line.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
                    line.geometry.attributes.position.needsUpdate = true;
                    line.visible = true;
                }
            });
        } else {
            // Hide left hand if not visible
            Object.values(this.leftHand.joints).forEach(joint => joint.visible = false);
            this.leftHand.connections.forEach(line => line.visible = false);
        }
        
        // Update right hand
        if (results.rightHandLandmarks && config.scene.showHands) {
            results.rightHandLandmarks.forEach((landmark, i) => {
                if (this.rightHand.joints[i]) {
                    this.rightHand.joints[i].position.x = (landmark.x - 0.5) * 2;
                    this.rightHand.joints[i].position.y = -(landmark.y - 0.5) * 2;
                    this.rightHand.joints[i].position.z = -landmark.z * 2;
                    this.rightHand.joints[i].visible = true;
                }
            });
            
            // Update right hand connections
            const handConnections = [
                [0, 1], [1, 2], [2, 3], [3, 4],            // Thumb
                [0, 5], [5, 6], [6, 7], [7, 8],            // Index finger
                [0, 9], [9, 10], [10, 11], [11, 12],       // Middle finger
                [0, 13], [13, 14], [14, 15], [15, 16],     // Ring finger
                [0, 17], [17, 18], [18, 19], [19, 20],     // Pinky
                [5, 9], [9, 13], [13, 17]                  // Palm
            ];
            
            handConnections.forEach((connection, i) => {
                const [startIdx, endIdx] = connection;
                const startLandmark = results.rightHandLandmarks[startIdx];
                const endLandmark = results.rightHandLandmarks[endIdx];
                
                if (startLandmark && endLandmark) {
                    const line = this.rightHand.connections[i];
                    const positions = new Float32Array([
                        (startLandmark.x - 0.5) * 2, -(startLandmark.y - 0.5) * 2, -startLandmark.z * 2,
                        (endLandmark.x - 0.5) * 2, -(endLandmark.y - 0.5) * 2, -endLandmark.z * 2
                    ]);
                    
                    line.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
                    line.geometry.attributes.position.needsUpdate = true;
                    line.visible = true;
                }
            });
        } else {
            // Hide right hand if not visible
            Object.values(this.rightHand.joints).forEach(joint => joint.visible = false);
            this.rightHand.connections.forEach(line => line.visible = false);
        }
        
        // Update face mesh
        if (results.faceLandmarks && config.scene.showFaceMesh) {
            // Create vertices for face mesh
            const vertices = [];
            const indices = [];
            
            results.faceLandmarks.forEach(landmark => {
                vertices.push(
                    (landmark.x - 0.5) * 2,
                    -(landmark.y - 0.5) * 2,
                    -landmark.z * 2
                );
            });
            
            // Use a simplified set of triangles for the face mesh
            // For a complete face mesh, you'd need the full indices array from MediaPipe
            // This is a simplified version for visualization
            if (results.faceLandmarks.length > 0) {
                // Create a basic wireframe
                const geometry = new THREE.BufferGeometry();
                geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
                
                // Use a tessellation pattern (simplified)
                for (let i = 0; i < vertices.length/3 - 2; i += 2) {
                    indices.push(i, i+1, i+2);
                }
                
                if (indices.length > 0) {
                    geometry.setIndex(indices);
                    geometry.computeVertexNormals();
                    this.face.mesh.geometry.dispose();
                    this.face.mesh.geometry = geometry;
                    this.face.mesh.visible = true;
                }
            }
        } else {
            this.face.mesh.visible = false;
        }
    }
    
    animate() {
        if (!this.initialized) return;
        
        requestAnimationFrame(() => this.animate());
        
        this.controls.update();
        this.renderer.render(this.scene, this.camera);
    }
}

export { Scene3D };

