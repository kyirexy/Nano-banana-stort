# 🔍 项目创建问题诊断指南

## 🚨 问题描述

创建故事时响应很慢，没有跳转到工作台。

## 🔧 已添加的调试功能

我已经为项目创建流程添加了详细的调试日志，现在可以精确定位问题所在。

### **调试日志位置**
- **前端**: 浏览器控制台
- **后端**: 服务器控制台

---

## 🚀 诊断步骤

### **第一步：打开浏览器控制台**
```bash
# 访问创建页面
http://localhost:3000/create

# 按 F12 打开开发者工具
# 切换到 "Console" 标签
```

### **第二步：尝试创建项目**
1. 填写项目信息
2. 选择模板（可选）
3. 点击 "创建故事" 按钮
4. 观察控制台日志

### **第三步：查看调试信息**

#### **前端日志（浏览器控制台）**
```
🚀 Starting project creation...
📝 Created character mapping: {...}
📡 Sending request to /api/projects...
⏱️ API request took XXXms
📥 API response: {...}
✅ Project created successfully, redirecting to: /storyboard/xxx
```

#### **后端日志（服务器控制台）**
```
🎬 Project creation API called
📝 Project creation request: {...}
💾 Saving project to database...
✅ Project saved successfully
🎭 Creating scenes from template: xxx
📖 Found template: xxx with X scenes
💾 Saving scenes to database...
✅ Scenes saved successfully: X scenes
🎉 Project creation completed successfully: xxx
```

---

## 🔍 常见问题诊断

### **问题1: API请求超时**
**症状**: 前端显示 "API request took XXXms" 时间很长
**可能原因**:
- 网络连接问题
- 服务器响应慢
- 数据库写入慢

**解决方案**:
- 检查网络连接
- 重启开发服务器
- 检查磁盘空间

### **问题2: 模板处理慢**
**症状**: 后端日志卡在 "Creating scenes from template"
**可能原因**:
- 模板数据过大
- 角色映射处理复杂
- 文件写入慢

**解决方案**:
- 选择简单的模板测试
- 检查 data 目录权限
- 重启服务器

### **问题3: 跳转失败**
**症状**: 项目创建成功但页面没有跳转
**可能原因**:
- 路由问题
- 页面加载问题
- JavaScript 错误

**解决方案**:
- 检查浏览器控制台错误
- 手动访问生成的项目ID
- 刷新页面

### **问题4: 数据库写入失败**
**症状**: 后端日志显示保存失败
**可能原因**:
- 文件权限问题
- 磁盘空间不足
- 数据格式错误

**解决方案**:
- 检查 data 目录权限
- 清理磁盘空间
- 检查 JSON 格式

---

## 🛠️ 快速修复

### **修复1: 重启服务**
```bash
# 停止开发服务器 (Ctrl+C)
# 重新启动
npm run dev
```

### **修复2: 清理数据**
```bash
# 删除 data 目录（会丢失所有数据）
rm -rf data
# 或者重命名备份
mv data data_backup
```

### **修复3: 检查权限**
```bash
# 确保 data 目录可写
chmod 755 data
```

### **修复4: 简化测试**
1. 选择最简单的模板
2. 不生成角色
3. 使用默认设置

---

## 📊 性能基准

### **正常性能指标**
- **API请求时间**: < 1000ms
- **项目保存**: < 500ms
- **场景创建**: < 200ms per scene
- **总创建时间**: < 2000ms

### **如果超过基准**
- 检查网络连接
- 检查服务器资源
- 检查数据库性能

---

## 🎯 测试建议

### **最小化测试**
1. 只填写项目标题
2. 使用默认设置
3. 不选择模板
4. 不生成角色

### **逐步增加复杂度**
1. 添加页面数量
2. 选择简单模板
3. 生成一个角色
4. 测试完整流程

---

## 📞 如果问题持续

如果按照以上步骤仍无法解决问题：

1. **收集日志**: 复制完整的控制台日志
2. **记录步骤**: 详细记录操作步骤
3. **检查环境**: 确认开发环境状态
4. **联系支持**: 提供详细的错误信息

现在就去测试，查看控制台日志，找出具体的问题所在！🔍✨
