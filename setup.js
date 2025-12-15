
const fs = require('fs');
const path = require('path');

// Helper to create directory
const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`Created folder: ${dir}`);
  }
};

// All project files content
const files = {
  'fix-gradle.js': `import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = __dirname;
const androidDir = path.join(projectRoot, 'android');
const gradleProps = path.join(androidDir, 'gradle.properties');
const buildGradle = path.join(androidDir, 'build.gradle');
const wrapperProps = path.join(androidDir, 'gradle', 'wrapper', 'gradle-wrapper.properties');

// --- 1. Check Path for Non-ASCII Characters ---
if (/[^\\u0000-\\u007F]/.test(projectRoot)) {
  console.warn('\\n\\n⚠️⚠️⚠️ CRITICAL WARNING ⚠️⚠️⚠️');
  console.warn('The project path contains non-ASCII characters (Chinese/Symbols).');
  console.warn(\`Current Path: \${projectRoot}\`);
  console.warn('This causes Android Studio to CRASH.');
  console.warn('✅ SOLUTION: Move this project to a simple path like "D:\\\\projects\\\\turtle-soup-ai"\\n\\n');
}

if (fs.existsSync(androidDir)) {
  console.log('🔧 Applying Android Build Fixes...');

  // --- 2. Fix gradle.properties ---
  const fixLine = 'android.overridePathCheck=true';
  let propsContent = '';
  
  const defaultProps = \`org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
android.enableJetifier=true
\`;

  if (fs.existsSync(gradleProps)) {
    propsContent = fs.readFileSync(gradleProps, 'utf-8');
    if (!propsContent.includes(fixLine)) {
      propsContent += \`\\n\${fixLine}\`;
      fs.writeFileSync(gradleProps, propsContent);
      console.log('  ✅ Added path check override to gradle.properties');
    }
  } else {
    propsContent = defaultProps + fixLine;
    fs.writeFileSync(gradleProps, propsContent);
    console.log('  ✅ Created gradle.properties');
  }

  // --- 3. Enforce Stable Root build.gradle (AGP 8.2.1) ---
  const rootBuildGradleContent = \`
buildscript {
    repositories {
        google()
        mavenCentral()
    }
    dependencies {
        classpath 'com.android.tools.build:gradle:8.2.1'
        classpath 'com.google.gms:google-services:4.4.0'
    }
}

ext {
    minSdkVersion = 22
    compileSdkVersion = 34
    targetSdkVersion = 34
    androidxActivityVersion = '1.8.0'
    androidxAppCompatVersion = '1.6.1'
    androidxCoordinatorLayoutVersion = '1.2.0'
    androidxCoreVersion = '1.12.0'
    androidxFragmentVersion = '1.6.2'
    coreSplashScreenVersion = '1.0.1'
    androidxWebkitVersion = '1.9.0'
    junitVersion = '4.13.2'
    androidxEspressoCoreVersion = '3.5.1'
    cordovaAndroidVersion = '10.1.1'
}

allprojects {
    repositories {
        google()
        mavenCentral()
    }
}

task clean(type: Delete) {
    delete rootProject.buildDir
}
\`;
  fs.writeFileSync(buildGradle, rootBuildGradleContent);
  console.log('  ✅ Enforced stable root build.gradle (AGP 8.2.1) with version variables');

  // --- 4. Enforce Stable Gradle Wrapper (8.2.1) ---
  const wrapperDir = path.dirname(wrapperProps);
  if (!fs.existsSync(wrapperDir)) {
    fs.mkdirSync(wrapperDir, { recursive: true });
  }

  const wrapperContent = \`distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\\\://services.gradle.org/distributions/gradle-8.2.1-bin.zip
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
\`;
  fs.writeFileSync(wrapperProps, wrapperContent);
  console.log('  ✅ Enforced stable gradle-wrapper.properties (v8.2.1)');

} else {
  console.log('ℹ️ Android directory not found. Run "npm run android:init" first.');
}
`,

  'package.json': `{
  "name": "turtle-soup-ai",
  "version": "1.0.0",
  "description": "AI-powered Lateral Thinking Puzzle Game",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "android:init": "npm install @capacitor/core@latest @capacitor/cli@latest @capacitor/android@latest",
    "android:sync": "npm run build && npx cap add android && npx cap sync && node fix-gradle.js",
    "android:open": "npx cap open android",
    "android:build-apk": "npm run android:sync && cd android && gradlew assembleDebug"
  },
  "dependencies": {
    "@google/genai": "*",
    "@capacitor/core": "^6.0.0",
    "@capacitor/android": "^6.0.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@capacitor/cli": "^6.0.0",
    "@types/node": "^20.11.0",
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.2.0",
    "cross-env": "^7.0.3",
    "typescript": "^5.2.0",
    "vite": "^5.0.0"
  }
}`,

  'vite.config.ts': `import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, (process as any).cwd(), '');
  return {
    base: './',
    plugins: [react()],
    define: {
      'process.env.API_KEY': JSON.stringify("AIzaSyAA5TqVkXmKs_E7RzSW74u_I-gLC6fXe6E")
    }
  };
});`,

  'metadata.json': `{
  "name": "Turtle Soup AI (海龟汤)",
  "description": "An AI-powered Lateral Thinking Puzzle (Turtle Soup) host that generates mysteries and guides you to the truth through progressive disclosure.",
  "requestFramePermissions": []
}`,

  'index.html': `<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
    <meta name="theme-color" content="#0c0a09" />
    <title>海龟汤幻境</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
      tailwind.config = {
        theme: {
          extend: {
            colors: {
              'oil-dark': '#0c0a09',
              'oil-paper': '#eaddcf',
              'oil-amber': '#78350f',
              'oil-red': '#450a0a',
            },
            fontFamily: {
              serif: ['"Crimson Text"', 'Georgia', 'serif'],
              sans: ['Inter', 'system-ui', 'sans-serif'],
            },
            animation: {
              'fade-in': 'fadeIn 0.8s ease-out',
              'float': 'float 6s ease-in-out infinite',
              'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
              'shine': 'shine 3s infinite',
              'music-bar': 'musicBar 1s ease-in-out infinite',
            },
            keyframes: {
              fadeIn: {
                '0%': { opacity: '0', filter: 'blur(5px)' },
                '100%': { opacity: '1', filter: 'blur(0)' },
              },
              float: {
                '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
                '50%': { transform: 'translateY(-15px) rotate(2deg)' },
              },
              shine: {
                '0%': { transform: 'translateX(-100%) skewX(-12deg)' },
                '20%': { transform: 'translateX(100%) skewX(-12deg)' },
                '100%': { transform: 'translateX(100%) skewX(-12deg)' }
              },
              musicBar: {
                '0%, 100%': { height: '30%' },
                '50%': { height: '100%' },
              }
            }
          },
        },
      }
    </script>
    <link href="https://fonts.googleapis.com/css2?family=Crimson+Text:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet">
    <style>
      html, body {
        height: 100%;
        overflow: hidden;
        background-color: #0c0a09;
        color: #d6d3d1;
        font-family: 'Crimson Text', serif;
      }
      body::before {
        content: "";
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-image: url("https://www.transparenttextures.com/patterns/canvas-orange.png");
        opacity: 0.15;
        pointer-events: none;
        z-index: 9999;
        mix-blend-mode: overlay;
      }
      .scrollbar-thin::-webkit-scrollbar {
        width: 6px;
      }
      .scrollbar-thin::-webkit-scrollbar-track {
        background: #1c1917;
      }
      .scrollbar-thin::-webkit-scrollbar-thumb {
        background-color: #44403c;
        border-radius: 3px;
      }
    </style>
    <script type="importmap">
    {
      "imports": {
        "react": "https://esm.sh/react@^19.2.3",
        "react/": "https://esm.sh/react@^19.2.3/",
        "react-dom/": "https://esm.sh/react-dom@^19.2.3/",
        "vite": "https://esm.sh/vite@^7.3.0",
        "@vitejs/plugin-react": "https://esm.sh/@vitejs/plugin-react@^5.1.2",
        "@google/genai": "https://esm.sh/@google/genai@^1.33.0",
        "path": "https://esm.sh/path@^0.12.7",
        "url": "https://esm.sh/url@^0.11.4",
        "@capacitor/cli": "https://esm.sh/@capacitor/cli@^6.0.0"
      }
    }
    </script>
  </head>
  <body>
    <svg width="0" height="0" style="position: absolute; pointer-events: none;">
      <defs>
        <filter id="oil-paint-effect">
          <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves="3" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G" />
          <feColorMatrix type="saturate" values="1.4" />
        </filter>
        <filter id="paper-texture">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="5" result="noise" />
          <feDiffuseLighting in="noise" lighting-color="#eaddcf" surfaceScale="2">
            <feDistantLight azimuth="45" elevation="60" />
          </feDiffuseLighting>
        </filter>
      </defs>
    </svg>
    <div id="root" class="h-full"></div>
    <script type="module" src="/index.tsx"></script>
  </body>
</html>`,

  'index.tsx': `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`,

  'capacitor.config.ts': `import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.turtlesoup.ai',
  appName: '海龟汤幻境',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;`
};

// Write files
Object.entries(files).forEach(([fileName, content]) => {
  const filePath = path.join(__dirname, fileName);
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, content);
  console.log(`✅ Created ${fileName}`);
});

console.log('\\n🎉 Setup Complete! Run "npm run android:sync" to update the Android project.');
