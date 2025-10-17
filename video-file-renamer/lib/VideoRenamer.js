const fs = require('fs-extra');
const path = require('path');
const inquirer = require('inquirer');
const chalk = require('chalk');
const ora = require('ora');
const glob = require('glob');

class VideoRenamer {
  constructor(directory) {
    this.directory = path.resolve(directory);
    this.supportedFormats = [
      '.mp4', '.avi', '.mkv', '.mov', '.wmv', '.flv', '.webm', 
      '.m4v', '.3gp', '.ogv', '.ts', '.m2ts', '.mts'
    ];
    this.renameHistory = [];
    this.backupDir = path.join(this.directory, '.video-renamer-backup');
  }

  // 获取目录中的所有视频文件
  async getVideoFiles() {
    const pattern = path.join(this.directory, '**/*');
    const files = glob.sync(pattern, { nodir: true });
    
    return files.filter(file => {
      const ext = path.extname(file).toLowerCase();
      return this.supportedFormats.includes(ext);
    });
  }

  // 列出视频文件
  async listVideos() {
    const spinner = ora('正在扫描视频文件...').start();
    
    try {
      const videoFiles = await this.getVideoFiles();
      spinner.stop();
      
      if (videoFiles.length === 0) {
        console.log(chalk.yellow('未找到任何视频文件'));
        return;
      }

      console.log(chalk.green(`\n找到 ${videoFiles.length} 个视频文件:\n`));
      
      videoFiles.forEach((file, index) => {
        const relativePath = path.relative(this.directory, file);
        const stats = fs.statSync(file);
        const size = this.formatFileSize(stats.size);
        console.log(`${index + 1}. ${chalk.cyan(relativePath)} ${chalk.gray(`(${size})`)}`);
      });
    } catch (error) {
      spinner.stop();
      throw error;
    }
  }

  // 交互式重命名模式
  async interactiveMode() {
    console.log(chalk.blue.bold('\n🎬 视频文件批量重命名工具 - 交互模式\n'));
    
    const videoFiles = await this.getVideoFiles();
    if (videoFiles.length === 0) {
      console.log(chalk.yellow('未找到任何视频文件'));
      return;
    }

    console.log(chalk.green(`找到 ${videoFiles.length} 个视频文件\n`));

    // 选择操作类型
    const { operation } = await inquirer.prompt([
      {
        type: 'list',
        name: 'operation',
        message: '请选择要执行的操作:',
        choices: [
          { name: '🔍 预览重命名结果', value: 'preview' },
          { name: '✏️  替换文件名中的文本', value: 'replace' },
          { name: '➕ 添加前缀/后缀', value: 'add' },
          { name: '➖ 删除前缀/后缀', value: 'remove' },
          { name: '🔢 按序号重命名', value: 'sequence' },
          { name: '📝 自定义重命名规则', value: 'custom' }
        ]
      }
    ]);

    switch (operation) {
      case 'preview':
        await this.previewRename(videoFiles);
        break;
      case 'replace':
        await this.replaceText(videoFiles);
        break;
      case 'add':
        await this.addPrefixSuffix(videoFiles);
        break;
      case 'remove':
        await this.removePrefixSuffix(videoFiles);
        break;
      case 'sequence':
        await this.sequenceRename(videoFiles);
        break;
      case 'custom':
        await this.customRename(videoFiles);
        break;
    }
  }

  // 预览重命名
  async previewRename(videoFiles) {
    const { pattern } = await inquirer.prompt([
      {
        type: 'input',
        name: 'pattern',
        message: '请输入重命名模式 (使用 {original} 表示原文件名, {index} 表示序号):',
        default: '{index:02d} - {original}'
      }
    ]);

    const preview = this.generatePreview(videoFiles, pattern);
    this.displayPreview(preview);

    const { confirm } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'confirm',
        message: '是否执行重命名?',
        default: false
      }
    ]);

    if (confirm) {
      await this.executeRename(preview);
    }
  }

  // 替换文本
  async replaceText(videoFiles) {
    const { search, replacement, caseSensitive } = await inquirer.prompt([
      {
        type: 'input',
        name: 'search',
        message: '请输入要替换的文本:'
      },
      {
        type: 'input',
        name: 'replacement',
        message: '请输入替换为的文本:'
      },
      {
        type: 'confirm',
        name: 'caseSensitive',
        message: '是否区分大小写?',
        default: false
      }
    ]);

    const preview = videoFiles.map(file => {
      const originalName = path.basename(file);
      const newName = caseSensitive 
        ? originalName.replace(new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), replacement)
        : originalName.replace(new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), replacement);
      
      return {
        oldPath: file,
        newPath: path.join(path.dirname(file), newName),
        originalName,
        newName
      };
    });

    this.displayPreview(preview);

    const { confirm } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'confirm',
        message: '是否执行重命名?',
        default: false
      }
    ]);

    if (confirm) {
      await this.executeRename(preview);
    }
  }

  // 添加前缀/后缀
  async addPrefixSuffix(videoFiles) {
    const { prefix, suffix } = await inquirer.prompt([
      {
        type: 'input',
        name: 'prefix',
        message: '请输入要添加的前缀 (留空跳过):',
        default: ''
      },
      {
        type: 'input',
        name: 'suffix',
        message: '请输入要添加的后缀 (留空跳过):',
        default: ''
      }
    ]);

    const preview = videoFiles.map(file => {
      const originalName = path.basename(file);
      const ext = path.extname(originalName);
      const nameWithoutExt = path.basename(originalName, ext);
      const newName = `${prefix}${nameWithoutExt}${suffix}${ext}`;
      
      return {
        oldPath: file,
        newPath: path.join(path.dirname(file), newName),
        originalName,
        newName
      };
    });

    this.displayPreview(preview);

    const { confirm } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'confirm',
        message: '是否执行重命名?',
        default: false
      }
    ]);

    if (confirm) {
      await this.executeRename(preview);
    }
  }

  // 删除前缀/后缀
  async removePrefixSuffix(videoFiles) {
    const { prefix, suffix } = await inquirer.prompt([
      {
        type: 'input',
        name: 'prefix',
        message: '请输入要删除的前缀 (留空跳过):',
        default: ''
      },
      {
        type: 'input',
        name: 'suffix',
        message: '请输入要删除的后缀 (留空跳过):',
        default: ''
      }
    ]);

    const preview = videoFiles.map(file => {
      const originalName = path.basename(file);
      const ext = path.extname(originalName);
      let nameWithoutExt = path.basename(originalName, ext);
      
      // 删除前缀
      if (prefix && nameWithoutExt.startsWith(prefix)) {
        nameWithoutExt = nameWithoutExt.substring(prefix.length);
      }
      
      // 删除后缀
      if (suffix && nameWithoutExt.endsWith(suffix)) {
        nameWithoutExt = nameWithoutExt.substring(0, nameWithoutExt.length - suffix.length);
      }
      
      const newName = `${nameWithoutExt}${ext}`;
      
      return {
        oldPath: file,
        newPath: path.join(path.dirname(file), newName),
        originalName,
        newName
      };
    });

    this.displayPreview(preview);

    const { confirm } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'confirm',
        message: '是否执行重命名?',
        default: false
      }
    ]);

    if (confirm) {
      await this.executeRename(preview);
    }
  }

  // 按序号重命名
  async sequenceRename(videoFiles) {
    const { pattern, startIndex, padding } = await inquirer.prompt([
      {
        type: 'input',
        name: 'pattern',
        message: '请输入重命名模式 (使用 {index} 表示序号):',
        default: 'Episode {index} - {original}'
      },
      {
        type: 'number',
        name: 'startIndex',
        message: '起始序号:',
        default: 1
      },
      {
        type: 'number',
        name: 'padding',
        message: '序号位数 (例如: 2 表示 01, 02, 03):',
        default: 2
      }
    ]);

    const preview = videoFiles.map((file, index) => {
      const originalName = path.basename(file);
      const ext = path.extname(originalName);
      const nameWithoutExt = path.basename(originalName, ext);
      
      const paddedIndex = String(startIndex + index).padStart(padding, '0');
      const newName = pattern
        .replace(/{index}/g, paddedIndex)
        .replace(/{original}/g, nameWithoutExt) + ext;
      
      return {
        oldPath: file,
        newPath: path.join(path.dirname(file), newName),
        originalName,
        newName
      };
    });

    this.displayPreview(preview);

    const { confirm } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'confirm',
        message: '是否执行重命名?',
        default: false
      }
    ]);

    if (confirm) {
      await this.executeRename(preview);
    }
  }

  // 自定义重命名
  async customRename(videoFiles) {
    const { pattern } = await inquirer.prompt([
      {
        type: 'input',
        name: 'pattern',
        message: '请输入重命名模式 (使用 {original} 表示原文件名, {index} 表示序号):',
        default: '{original}'
      }
    ]);

    const preview = this.generatePreview(videoFiles, pattern);
    this.displayPreview(preview);

    const { confirm } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'confirm',
        message: '是否执行重命名?',
        default: false
      }
    ]);

    if (confirm) {
      await this.executeRename(preview);
    }
  }

  // 生成预览
  generatePreview(videoFiles, pattern) {
    return videoFiles.map((file, index) => {
      const originalName = path.basename(file);
      const ext = path.extname(originalName);
      const nameWithoutExt = path.basename(originalName, ext);
      
      const paddedIndex = String(index + 1).padStart(2, '0');
      const newName = pattern
        .replace(/{index:(\d+)d}/g, (match, digits) => {
          return String(index + 1).padStart(parseInt(digits), '0');
        })
        .replace(/{index}/g, paddedIndex)
        .replace(/{original}/g, nameWithoutExt) + ext;
      
      return {
        oldPath: file,
        newPath: path.join(path.dirname(file), newName),
        originalName,
        newName
      };
    });
  }

  // 显示预览
  displayPreview(preview) {
    console.log(chalk.blue.bold('\n📋 重命名预览:\n'));
    
    preview.forEach((item, index) => {
      const relativeOldPath = path.relative(this.directory, item.oldPath);
      const relativeNewPath = path.relative(this.directory, item.newPath);
      
      console.log(`${index + 1}. ${chalk.red(relativeOldPath)}`);
      console.log(`   ${chalk.green('→')} ${chalk.green(relativeNewPath)}\n`);
    });
  }

  // 执行重命名
  async executeRename(preview) {
    const spinner = ora('正在执行重命名...').start();
    const renameHistory = [];
    
    try {
      // 创建备份目录
      await fs.ensureDir(this.backupDir);
      
      for (const item of preview) {
        if (item.oldPath !== item.newPath) {
          // 检查新文件名是否已存在
          if (await fs.pathExists(item.newPath)) {
            throw new Error(`文件已存在: ${path.relative(this.directory, item.newPath)}`);
          }
          
          // 备份原文件
          const backupPath = path.join(this.backupDir, path.basename(item.oldPath));
          await fs.copy(item.oldPath, backupPath);
          
          // 重命名文件
          await fs.move(item.oldPath, item.newPath);
          
          renameHistory.push({
            oldPath: item.oldPath,
            newPath: item.newPath,
            backupPath: backupPath
          });
        }
      }
      
      // 保存重命名历史
      this.renameHistory = renameHistory;
      await fs.writeJson(path.join(this.directory, '.video-renamer-history.json'), {
        timestamp: new Date().toISOString(),
        operations: renameHistory
      });
      
      spinner.succeed(`成功重命名 ${renameHistory.length} 个文件`);
      console.log(chalk.green(`\n✅ 重命名完成! 备份文件保存在: ${this.backupDir}`));
      
    } catch (error) {
      spinner.fail('重命名失败');
      
      // 尝试恢复
      for (const item of renameHistory) {
        try {
          if (await fs.pathExists(item.newPath)) {
            await fs.move(item.newPath, item.oldPath);
          }
        } catch (restoreError) {
          console.error(chalk.red(`恢复失败: ${item.oldPath}`));
        }
      }
      
      throw error;
    }
  }

  // 批量模式
  async batchMode(options) {
    const videoFiles = await this.getVideoFiles();
    if (videoFiles.length === 0) {
      console.log(chalk.yellow('未找到任何视频文件'));
      return;
    }

    let preview = [];

    if (options.pattern) {
      preview = this.generatePreview(videoFiles, options.pattern);
    } else if (options.replace && options.with) {
      preview = videoFiles.map(file => {
        const originalName = path.basename(file);
        const newName = originalName.replace(new RegExp(options.replace.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), options.with);
        
        return {
          oldPath: file,
          newPath: path.join(path.dirname(file), newName),
          originalName,
          newName
        };
      });
    } else if (options.addPrefix || options.addSuffix) {
      preview = videoFiles.map(file => {
        const originalName = path.basename(file);
        const ext = path.extname(originalName);
        const nameWithoutExt = path.basename(originalName, ext);
        const newName = `${options.addPrefix || ''}${nameWithoutExt}${options.addSuffix || ''}${ext}`;
        
        return {
          oldPath: file,
          newPath: path.join(path.dirname(file), newName),
          originalName,
          newName
        };
      });
    } else if (options.removePrefix || options.removeSuffix) {
      preview = videoFiles.map(file => {
        const originalName = path.basename(file);
        const ext = path.extname(originalName);
        let nameWithoutExt = path.basename(originalName, ext);
        
        if (options.removePrefix && nameWithoutExt.startsWith(options.removePrefix)) {
          nameWithoutExt = nameWithoutExt.substring(options.removePrefix.length);
        }
        
        if (options.removeSuffix && nameWithoutExt.endsWith(options.removeSuffix)) {
          nameWithoutExt = nameWithoutExt.substring(0, nameWithoutExt.length - options.removeSuffix.length);
        }
        
        const newName = `${nameWithoutExt}${ext}`;
        
        return {
          oldPath: file,
          newPath: path.join(path.dirname(file), newName),
          originalName,
          newName
        };
      });
    }

    if (preview.length === 0) {
      console.log(chalk.yellow('未指定有效的重命名规则'));
      return;
    }

    if (options.preview) {
      this.displayPreview(preview);
    } else {
      this.displayPreview(preview);
      
      const { confirm } = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'confirm',
          message: '是否执行重命名?',
          default: false
        }
      ]);

      if (confirm) {
        await this.executeRename(preview);
      }
    }
  }

  // 撤销上次重命名
  async undoLastRename() {
    const historyFile = path.join(this.directory, '.video-renamer-history.json');
    
    if (!await fs.pathExists(historyFile)) {
      console.log(chalk.yellow('没有找到重命名历史记录'));
      return;
    }

    const history = await fs.readJson(historyFile);
    const spinner = ora('正在撤销重命名...').start();

    try {
      for (const operation of history.operations) {
        if (await fs.pathExists(operation.newPath)) {
          await fs.move(operation.newPath, operation.oldPath);
        }
      }

      // 删除历史文件
      await fs.remove(historyFile);
      
      spinner.succeed('撤销重命名完成');
      console.log(chalk.green(`✅ 已撤销 ${history.operations.length} 个文件的重命名`));
      
    } catch (error) {
      spinner.fail('撤销重命名失败');
      throw error;
    }
  }

  // 格式化文件大小
  formatFileSize(bytes) {
    const sizes = ['B', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 B';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  }
}

module.exports = VideoRenamer;