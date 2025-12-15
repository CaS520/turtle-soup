import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = __dirname;
const androidDir = path.join(projectRoot, 'android');
const gradleProps = path.join(androidDir, 'gradle.properties');
const buildGradle = path.join(androidDir, 'build.gradle');
const wrapperProps = path.join(androidDir, 'gradle', 'wrapper', 'gradle-wrapper.properties');

// --- 1. Check Path for Non-ASCII Characters ---
if (/[^\u0000-\u007F]/.test(projectRoot)) {
  console.warn('\n\n⚠️⚠️⚠️ CRITICAL WARNING ⚠️⚠️⚠️');
  console.warn('The project path contains non-ASCII characters (Chinese/Symbols).');
  console.warn(`Current Path: ${projectRoot}`);
  console.warn('This causes Android Studio to CRASH.');
  console.warn('✅ SOLUTION: Move this project to a simple path like "D:\\projects\\turtle-soup-ai"\n\n');
}

if (fs.existsSync(androidDir)) {
  console.log('🔧 Applying Android Build Fixes...');

  // --- 2. Fix gradle.properties ---
  const fixLine = 'android.overridePathCheck=true';
  let propsContent = '';
  
  const defaultProps = `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
android.enableJetifier=true
`;

  if (fs.existsSync(gradleProps)) {
    propsContent = fs.readFileSync(gradleProps, 'utf-8');
    if (!propsContent.includes(fixLine)) {
      propsContent += `\n${fixLine}`;
      fs.writeFileSync(gradleProps, propsContent);
      console.log('  ✅ Added path check override to gradle.properties');
    }
  } else {
    propsContent = defaultProps + fixLine;
    fs.writeFileSync(gradleProps, propsContent);
    console.log('  ✅ Created gradle.properties');
  }

  // --- 3. Enforce Stable Root build.gradle (AGP 8.2.1) ---
  // ADDED 'ext' block to define compileSdkVersion and others
  const rootBuildGradleContent = `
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
`;
  fs.writeFileSync(buildGradle, rootBuildGradleContent);
  console.log('  ✅ Enforced stable root build.gradle (AGP 8.2.1) with version variables');

  // --- 4. Enforce Stable Gradle Wrapper (8.2.1) ---
  const wrapperDir = path.dirname(wrapperProps);
  if (!fs.existsSync(wrapperDir)) {
    fs.mkdirSync(wrapperDir, { recursive: true });
  }

  const wrapperContent = `distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-8.2.1-bin.zip
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
`;
  fs.writeFileSync(wrapperProps, wrapperContent);
  console.log('  ✅ Enforced stable gradle-wrapper.properties (v8.2.1)');

} else {
  console.log('ℹ️ Android directory not found. Run "npm run android:init" first.');
}
