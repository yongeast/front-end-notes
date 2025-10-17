#!/usr/bin/env node

const fs = require('fs-extra');
const path = require('path');
const VideoRenamer = require('./lib/VideoRenamer');

// 测试目录
const testDir = path.join(__dirname, 'test-videos');

async function createTestFiles() {
  console.log('创建测试文件...');
  
  // 创建测试目录
  await fs.ensureDir(testDir);
  
  // 创建测试视频文件
  const testFiles = [
    'movie1.mp4',
    'movie2.avi',
    'episode1.mkv',
    'episode2.mov',
    'documentary.wmv'
  ];
  
  for (const file of testFiles) {
    const filePath = path.join(testDir, file);
    await fs.writeFile(filePath, 'test video content');
  }
  
  console.log('测试文件创建完成');
}

async function runTests() {
  try {
    // 创建测试文件
    await createTestFiles();
    
    const renamer = new VideoRenamer(testDir);
    
    console.log('\n=== 测试1: 列出视频文件 ===');
    await renamer.listVideos();
    
    console.log('\n=== 测试2: 预览重命名 ===');
    const videoFiles = await renamer.getVideoFiles();
    const preview = renamer.generatePreview(videoFiles, 'Test_{index:02d}_{original}');
    renamer.displayPreview(preview);
    
    console.log('\n=== 测试3: 文本替换预览 ===');
    const replacePreview = videoFiles.map(file => {
      const originalName = path.basename(file);
      const newName = originalName.replace(/movie/g, 'film');
      
      return {
        oldPath: file,
        newPath: path.join(path.dirname(file), newName),
        originalName,
        newName
      };
    });
    renamer.displayPreview(replacePreview);
    
    console.log('\n=== 测试4: 添加前缀后缀预览 ===');
    const addPreview = videoFiles.map(file => {
      const originalName = path.basename(file);
      const ext = path.extname(originalName);
      const nameWithoutExt = path.basename(originalName, ext);
      const newName = `HD_${nameWithoutExt}_1080p${ext}`;
      
      return {
        oldPath: file,
        newPath: path.join(path.dirname(file), newName),
        originalName,
        newName
      };
    });
    renamer.displayPreview(addPreview);
    
    console.log('\n✅ 所有测试完成!');
    
  } catch (error) {
    console.error('测试失败:', error.message);
  } finally {
    // 清理测试文件
    console.log('\n清理测试文件...');
    await fs.remove(testDir);
    console.log('清理完成');
  }
}

// 运行测试
runTests();