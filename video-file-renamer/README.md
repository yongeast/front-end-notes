# 视频文件批量重命名工具

一个功能强大的视频文件批量重命名工具，支持多种重命名模式和安全操作。

## ✨ 功能特性

- 🎬 **支持多种视频格式**: MP4, AVI, MKV, MOV, WMV, FLV, WebM, M4V, 3GP, OGV, TS, M2TS, MTS
- 🔄 **多种重命名模式**:
  - 文本替换
  - 添加前缀/后缀
  - 删除前缀/后缀
  - 按序号重命名
  - 自定义重命名规则
- 👀 **预览模式**: 重命名前预览所有更改
- 💾 **安全备份**: 自动创建备份文件
- ↩️ **撤销功能**: 支持撤销上次重命名操作
- 🖥️ **交互式界面**: 友好的命令行交互界面
- ⚡ **批量处理**: 支持批量处理大量文件

## 🚀 安装

```bash
# 克隆项目
git clone <repository-url>
cd video-file-renamer

# 安装依赖
npm install

# 全局安装（可选）
npm install -g .
```

## 📖 使用方法

### 交互式模式（推荐）

```bash
# 进入交互式模式
video-renamer interactive

# 或指定目录
video-renamer interactive -d /path/to/videos
```

### 批量模式

```bash
# 预览重命名结果
video-renamer batch --pattern "S01E{index:02d} - {original}" --preview

# 替换文本
video-renamer batch --replace "old_text" --with "new_text"

# 添加前缀
video-renamer batch --add-prefix "Episode_"

# 添加后缀
video-renamer batch --add-suffix "_HD"

# 删除前缀
video-renamer batch --remove-prefix "old_prefix"

# 删除后缀
video-renamer batch --remove-suffix "old_suffix"
```

### 其他命令

```bash
# 列出目录中的视频文件
video-renamer list -d /path/to/videos

# 撤销上次重命名操作
video-renamer undo -d /path/to/videos
```

## 🎯 重命名模式说明

### 模式变量

- `{original}`: 原文件名（不含扩展名）
- `{index}`: 文件序号（从1开始）
- `{index:02d}`: 带前导零的序号（如 01, 02, 03）

### 示例模式

```bash
# 按季集重命名
"S01E{index:02d} - {original}"

# 添加序号前缀
"{index:03d} - {original}"

# 简单序号
"Episode {index}"

# 保持原名但添加前缀
"HD_{original}"
```

## 📁 目录结构

```
video-file-renamer/
├── bin/
│   └── video-renamer.js      # 可执行文件
├── lib/
│   └── VideoRenamer.js       # 核心逻辑
├── package.json              # 项目配置
├── index.js                  # 主程序入口
└── README.md                 # 说明文档
```

## 🔧 高级功能

### 备份和恢复

- 所有重命名操作都会自动创建备份
- 备份文件保存在 `.video-renamer-backup` 目录
- 使用 `undo` 命令可以撤销操作

### 历史记录

- 重命名历史保存在 `.video-renamer-history.json`
- 包含操作时间戳和详细信息
- 支持基于历史记录的撤销操作

### 安全特性

- 重命名前检查目标文件是否已存在
- 操作失败时自动回滚
- 支持预览模式避免误操作

## 🛠️ 开发

```bash
# 安装开发依赖
npm install

# 运行测试
npm test

# 启动开发模式
npm start
```

## 📝 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📞 支持

如果您在使用过程中遇到问题，请：

1. 查看本文档的常见问题部分
2. 在 GitHub 上提交 Issue
3. 联系维护者

---

**注意**: 使用前请确保备份重要文件，虽然工具提供了自动备份功能，但建议手动备份重要数据。