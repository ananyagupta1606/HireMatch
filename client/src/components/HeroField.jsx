import { useEffect, useRef } from "react";

const vertexSource = `
	attribute vec2 position;
	varying vec2 uv;
	void main() {
		uv = position * 0.5 + 0.5;
		gl_Position = vec4(position, 0.0, 1.0);
	}
`;

const fragmentSource = `
	precision mediump float;
	varying vec2 uv;
	uniform vec2 resolution;
	uniform float time;

	void main() {
		vec2 point = (uv - 0.5) * vec2(resolution.x / resolution.y, 1.0);
		float t = time * 0.16;
		float firstFlow = abs(point.y - (0.13 * sin(point.x * 1.35 + t) + 0.035 * sin(point.x * 3.1 - t * 1.4)));
		float secondFlow = abs(point.y + 0.22 - 0.085 * sin(point.x * 0.9 - t * 0.8));
		float firstLine = 1.0 - smoothstep(0.004, 0.016, firstFlow);
		float secondLine = 1.0 - smoothstep(0.005, 0.018, secondFlow);
		float haze = exp(-firstFlow * 16.0) * 0.035 + exp(-secondFlow * 12.0) * 0.022;
		vec3 blue = vec3(0.40, 0.53, 0.68);
		vec3 amber = vec3(0.82, 0.62, 0.41);
		vec3 color = mix(blue, amber, smoothstep(-1.2, 1.2, point.x));
		float alpha = firstLine * 0.15 + secondLine * 0.09 + haze;
		gl_FragColor = vec4(color, alpha);
	}
`;

function createShader(gl, type, source) {
	const shader = gl.createShader(type);
	if (!shader) throw new Error("Unable to create the hero field shader.");

	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
		const message = gl.getShaderInfoLog(shader);
		gl.deleteShader(shader);
		throw new Error(message || "Unable to compile the hero field shader.");
	}
	return shader;
}

export default function HeroField() {
	const canvasRef = useRef(null);

	useEffect(() => {
		const canvas = canvasRef.current;
		const gl = canvas?.getContext("webgl", {
			alpha: true,
			antialias: false,
			powerPreference: "low-power",
		});
		if (!canvas || !gl) return undefined;

		let program;
		let frame = 0;
		let buffer;
		let resizeObserver;

		try {
			const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexSource);
			const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
			program = gl.createProgram();
			if (!program) throw new Error("Unable to create the hero field program.");
			gl.attachShader(program, vertexShader);
			gl.attachShader(program, fragmentShader);
			gl.linkProgram(program);
			gl.deleteShader(vertexShader);
			gl.deleteShader(fragmentShader);
			if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
				throw new Error(gl.getProgramInfoLog(program) || "Unable to link the hero field program.");
			}

			buffer = gl.createBuffer();
			if (!buffer) throw new Error("Unable to create the hero field buffer.");
			gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
			gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
			gl.useProgram(program);
			gl.enable(gl.BLEND);
			gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

			const position = gl.getAttribLocation(program, "position");
			gl.enableVertexAttribArray(position);
			gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

			const resolution = gl.getUniformLocation(program, "resolution");
			const time = gl.getUniformLocation(program, "time");
			const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
			const startedAt = performance.now();

			const render = (now) => {
				const { width, height } = canvas.getBoundingClientRect();
				const scale = Math.min(window.devicePixelRatio || 1, 1.5);
				const pixelWidth = Math.max(1, Math.round(width * scale));
				const pixelHeight = Math.max(1, Math.round(height * scale));
				if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
					canvas.width = pixelWidth;
					canvas.height = pixelHeight;
				}

				gl.viewport(0, 0, pixelWidth, pixelHeight);
				gl.clear(gl.COLOR_BUFFER_BIT);
				gl.uniform2f(resolution, pixelWidth, pixelHeight);
				gl.uniform1f(time, reducedMotion.matches ? 0 : (now - startedAt) / 1000);
				gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
				if (!reducedMotion.matches) frame = requestAnimationFrame(render);
			};

			resizeObserver = new ResizeObserver(() => {
				if (reducedMotion.matches) render(performance.now());
			});
			resizeObserver.observe(canvas);
			render(startedAt);
		} catch (error) {
			console.error("Could not initialize the WebGL hero field.", error);
		}

		return () => {
			cancelAnimationFrame(frame);
			resizeObserver?.disconnect();
			if (program) gl.deleteProgram(program);
			if (buffer) gl.deleteBuffer(buffer);
		};
	}, []);

	return <canvas ref={canvasRef} className="jobs-hero-field" aria-hidden="true" />;
}
