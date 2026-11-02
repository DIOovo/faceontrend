# 网站自动生成系统

## 系统概述

这是一个模板系统，用于快速生成新网站。只需填写一份变量文件，AI 工具会自动：
1. 读取你的变量定义
2. 将变量填入模板
3. 生成完整的新网站代码

## 工作流程

```
1. 创建变量文件 (config.md)
   ↓
2. 运行 AI 工具读取变量
   ↓
3. AI 工具从模板生成新网站
   ↓
4. 生成的网站可立即部署
```

## 下一步

1. 查看 `SITE_CONFIG_TEMPLATE.md` 来创建你的变量文件
2. 准备 AI 工具来生成网站
3. 每次创建新网站时，只需更新变量文件即可

## 支持的变量类型

### 基础身份信息
- `BRAND_NAME` - 网站品牌名称（如"Halloween AI Dance"）
- `BRAND_SHORT` - 简称（如"HAD"）
- `SITE_URL` - 网站 URL（如"https://keeponsteppindancetrend.com"）
- `SUPPORT_EMAIL` - 支持邮箱
- `SESSION_SECRET` - 会话密钥

### 第三方服务
- 阿里云百炼 API（Bailian）
- Neon PostgreSQL 数据库配置
- Replicate 内容审核
- Waffo 支付系统
- Vercel 部署

### 功能开关
- 是否启用生成功能
- 是否启用购买功能
- 是否启用一次性购买
- 是否启用真实生成

详见 `SITE_CONFIG_TEMPLATE.md`
