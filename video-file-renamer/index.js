#!/usr/bin/env node

const { program } = require('commander');
const inquirer = require('inquirer');
const chalk = require('chalk');
const ora = require('ora');
const path = require('path');
const fs = require('fs-extra');
const VideoRenamer = require('./lib/VideoRenamer');

// 支持的视频格式
const SUPPORTED_FORMATS = [
  '.mp4', '.avi', '.mkv', '.mov', '.wmv', '.flv', '.webm', 
  '.m4v', '.3gp', '.ogv', '.ts', '.m2ts', '.mts'
];

program
  .name('video-renamer')
  .description('批量视频文件重命名工具')
  .version('1.0.0');

program
  .command('interactive')
  .alias('i')
  .description('交互式重命名模式')
  .option('-d, --directory <path>', '指定视频文件目录', process.cwd())
  .action(async (options) => {
    try {
      const renamer = new VideoRenamer(options.directory);
      await renamer.interactiveMode();
    } catch (error) {
      console.error(chalk.red('错误:'), error.message);
      process.exit(1);
    }
  });

program
  .command('batch')
  .alias('b')
  .description('批量重命名模式')
  .option('-d, --directory <path>', '指定视频文件目录', process.cwd())
  .option('-p, --pattern <pattern>', '重命名模式 (例如: "S01E{index:02d} - {original}")')
  .option('-r, --replace <search>', '要替换的文本')
  .option('-w, --with <replacement>', '替换为的文本')
  .option('-a, --add-prefix <prefix>', '添加前缀')
  .option('-s, --add-suffix <suffix>', '添加后缀')
  .option('--remove-prefix <prefix>', '删除前缀')
  .option('--remove-suffix <suffix>', '删除后缀')
  .option('--preview', '预览模式，不实际重命名')
  .option('--backup', '创建备份')
  .action(async (options) => {
    try {
      const renamer = new VideoRenamer(options.directory);
      await renamer.batchMode(options);
    } catch (error) {
      console.error(chalk.red('错误:'), error.message);
      process.exit(1);
    }
  });

program
  .command('list')
  .alias('l')
  .description('列出目录中的视频文件')
  .option('-d, --directory <path>', '指定视频文件目录', process.cwd())
  .action(async (options) => {
    try {
      const renamer = new VideoRenamer(options.directory);
      await renamer.listVideos();
    } catch (error) {
      console.error(chalk.red('错误:'), error.message);
      process.exit(1);
    }
  });

program
  .command('undo')
  .description('撤销上次重命名操作')
  .option('-d, --directory <path>', '指定视频文件目录', process.cwd())
  .action(async (options) => {
    try {
      const renamer = new VideoRenamer(options.directory);
      await renamer.undoLastRename();
    } catch (error) {
      console.error(chalk.red('错误:'), error.message);
      process.exit(1);
    }
  });

// 如果没有提供命令，显示帮助
if (process.argv.length <= 2) {
  program.help();
}

program.parse();