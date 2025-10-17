#!/usr/bin/env node

// 设置正确的路径
const path = require('path');
const fs = require('fs');

// 获取脚本所在目录的父目录
const scriptDir = path.dirname(__filename);
const projectRoot = path.dirname(scriptDir);

// 添加项目根目录到模块搜索路径
require.main.paths.unshift(path.join(projectRoot, 'node_modules'));

// 加载主程序
require('../index.js');