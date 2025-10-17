# 使用示例

## 基本使用

### 1. 交互式模式

```bash
# 启动交互式重命名工具
video-renamer interactive

# 指定视频目录
video-renamer interactive -d /path/to/your/videos
```

### 2. 列出视频文件

```bash
# 查看当前目录的视频文件
video-renamer list

# 查看指定目录的视频文件
video-renamer list -d /path/to/videos
```

## 重命名示例

### 1. 按季集重命名

```bash
# 预览模式
video-renamer batch --pattern "S01E{index:02d} - {original}" --preview

# 执行重命名
video-renamer batch --pattern "S01E{index:02d} - {original}"
```

结果：
- `movie1.mp4` → `S01E01 - movie1.mp4`
- `movie2.mp4` → `S01E02 - movie2.mp4`
- `movie3.mp4` → `S01E03 - movie3.mp4`

### 2. 文本替换

```bash
# 将 "old" 替换为 "new"
video-renamer batch --replace "old" --with "new"

# 预览替换结果
video-renamer batch --replace "old" --with "new" --preview
```

结果：
- `old_movie.mp4` → `new_movie.mp4`
- `movie_old_version.avi` → `movie_new_version.avi`

### 3. 添加前缀和后缀

```bash
# 添加前缀
video-renamer batch --add-prefix "HD_"

# 添加后缀
video-renamer batch --add-suffix "_1080p"

# 同时添加前缀和后缀
video-renamer batch --add-prefix "HD_" --add-suffix "_1080p"
```

结果：
- `movie.mp4` → `HD_movie_1080p.mp4`

### 4. 删除前缀和后缀

```bash
# 删除前缀
video-renamer batch --remove-prefix "old_"

# 删除后缀
video-renamer batch --remove-suffix "_backup"

# 同时删除前缀和后缀
video-renamer batch --remove-prefix "old_" --remove-suffix "_backup"
```

结果：
- `old_movie_backup.mp4` → `movie.mp4`

### 5. 按序号重命名

```bash
# 简单序号
video-renamer batch --pattern "Episode {index}"

# 带前导零的序号
video-renamer batch --pattern "Episode {index:03d}"
```

结果：
- `movie1.mp4` → `Episode 001.mp4`
- `movie2.mp4` → `Episode 002.mp4`

## 高级用法

### 1. 组合使用

```bash
# 先添加前缀，再按序号重命名
video-renamer batch --add-prefix "Season1_" --pattern "{index:02d} - {original}"
```

### 2. 安全操作

```bash
# 预览所有更改
video-renamer batch --pattern "New_{original}" --preview

# 创建备份后重命名
video-renamer batch --pattern "New_{original}" --backup
```

### 3. 撤销操作

```bash
# 撤销上次重命名
video-renamer undo

# 撤销指定目录的重命名
video-renamer undo -d /path/to/videos
```

## 实际场景示例

### 场景1：整理电视剧集

```bash
# 将下载的剧集按季集重命名
video-renamer batch --pattern "The Office S01E{index:02d} - {original}"
```

### 场景2：统一文件命名规范

```bash
# 将所有视频文件添加质量标识
video-renamer batch --add-suffix "_HD"

# 然后按序号重命名
video-renamer batch --pattern "Video_{index:03d}"
```

### 场景3：清理下载文件名

```bash
# 删除下载网站添加的标识
video-renamer batch --remove-suffix "_[www.example.com]"

# 删除多余的空格和下划线
video-renamer batch --replace "  " --with " " --replace "__" --with "_"
```

### 场景4：批量处理不同格式

```bash
# 将所有视频文件统一为相同的前缀
video-renamer batch --pattern "MyVideos_{index:03d}_{original}"
```

## 注意事项

1. **预览模式**：建议先使用 `--preview` 参数预览重命名结果
2. **备份**：重要文件建议使用 `--backup` 参数创建备份
3. **撤销**：使用 `undo` 命令可以撤销上次操作
4. **文件冲突**：如果目标文件名已存在，操作会失败
5. **路径安全**：确保有足够的磁盘空间进行备份操作

## 故障排除

### 常见问题

1. **权限错误**：确保对目标目录有读写权限
2. **文件被占用**：确保视频文件没有被其他程序使用
3. **磁盘空间不足**：清理磁盘空间或使用 `--preview` 模式
4. **文件名冲突**：检查目标文件名是否已存在

### 恢复操作

如果操作出现问题，可以：

1. 使用 `undo` 命令撤销操作
2. 从 `.video-renamer-backup` 目录恢复文件
3. 检查 `.video-renamer-history.json` 了解操作历史