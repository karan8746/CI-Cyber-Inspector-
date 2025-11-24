
import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, NgZone, OnDestroy, ViewChild } from '@angular/core';

declare const THREE: any;

@Component({
  selector: 'app-three-background',
  template: '<div #canvasContainer class="hero-bg"></div>',
  styles: [`
    :host, .hero-bg {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: 0;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Fix: Replaced @HostListener decorator with the component's host property for better encapsulation and adherence to best practices.
  host: {
    '(window:resize)': 'onWindowResize()',
  },
})
export class ThreeBackgroundComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvasContainer') canvasContainer!: ElementRef;

  private camera: any;
  private scene: any;
  private renderer: any;
  private particles: any;
  private animationFrameId: number | null = null;

  constructor(private ngZone: NgZone) {}

  ngAfterViewInit(): void {
    this.ngZone.runOutsideAngular(() => {
      this.initThree();
      this.animate();
    });
  }

  ngOnDestroy(): void {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    // Proper cleanup of Three.js resources would go here
  }

  private initThree(): void {
    const container = this.canvasContainer.nativeElement;
    
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.renderer = new THREE.WebGLRenderer({ alpha: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(this.renderer.domElement);

    const geometry = new THREE.BufferGeometry();
    const vertices = [];
    const particleCount = 5000;

    for (let i = 0; i < particleCount; i++) {
        const x = (Math.random() - 0.5) * 2000;
        const y = (Math.random() - 0.5) * 2000;
        const z = (Math.random() - 0.5) * 2000;
        vertices.push(x, y, z);
    }
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));

    const material = new THREE.PointsMaterial({ color: 0x2575fc, size: 2, transparent: true, opacity: 0.6 });
    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);

    this.camera.position.z = 5;
  }

  private animate(): void {
    this.animationFrameId = requestAnimationFrame(() => this.animate());
    
    if (this.particles) {
        this.particles.rotation.x += 0.0001;
        this.particles.rotation.y += 0.0002;
    }
    
    this.renderer.render(this.scene, this.camera);
  }

  onWindowResize(): void {
    this.ngZone.runOutsideAngular(() => {
        if (this.camera && this.renderer) {
            this.renderer.setSize(window.innerWidth, window.innerHeight);
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
        }
    });
  }
}