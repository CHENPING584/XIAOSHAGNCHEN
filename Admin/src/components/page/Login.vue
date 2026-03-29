<template>
    <div class="login-wrap">
        <div class="login-panel">
            <div class="login-showcase">
                <div class="showcase-badge">Mall Admin</div>
                <div class="showcase-title">更清晰的商城管理工作台</div>
                <div class="showcase-text">集中处理用户、商品、订单与系统设置，保持每日运营节奏。</div>
                <div class="showcase-metrics">
                    <div class="metric-chip">
                        <span class="metric-chip-value">用户</span>
                        <span class="metric-chip-label">统一管理</span>
                    </div>
                    <div class="metric-chip">
                        <span class="metric-chip-value">订单</span>
                        <span class="metric-chip-label">实时追踪</span>
                    </div>
                    <div class="metric-chip">
                        <span class="metric-chip-value">商品</span>
                        <span class="metric-chip-label">高效运营</span>
                    </div>
                </div>
            </div>
            <div class="ms-login">
                <div class="ms-title-box">
                    <div class="ms-kicker">欢迎登录</div>
                    <div class="ms-title">商城后台管理系统</div>
                    <div class="ms-subtitle">输入管理员账号后进入控制台。</div>
                </div>
                <el-form :model="param" :rules="rules" ref="login" label-width="0px" class="ms-content">
                    <el-form-item prop="username">
                        <el-input v-model="param.username" placeholder="请输入用户名">
                            <el-button slot="prepend" icon="el-icon-lx-people"></el-button>
                        </el-input>
                    </el-form-item>
                    <el-form-item prop="password">
                        <el-input type="password" placeholder="请输入密码" v-model="param.password"
                            @keyup.enter.native="submitForm()" show-password>
                            <el-button slot="prepend" icon="el-icon-lx-lock"></el-button>
                        </el-input>
                    </el-form-item>
                    <div class="login-hint">
                        <span>测试账号</span>
                        <span>admin / 123456</span>
                    </div>
                    <div class="login-btn">
                        <el-button type="primary" @click="submitForm()">登录后台</el-button>
                    </div>
                </el-form>
            </div>
        </div>
    </div>
</template>

<script>
import { login } from '../../api';
export default {
    data: function () {
        return {
            param: {
                username: '',
                password: '',
            },
            rules: {
                username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
                password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
            },
        };
    },
    methods: {
        submitForm() {
            this.$refs.login.validate(valid => {
                if (valid) {
                    login(this.param).then(res => {
                        if (res.code === 200) {
                            this.$message({
                                message: '登录成功',
                                type: 'success',
                            });
                            localStorage.setItem('token', res.token);
                            localStorage.setItem('ms_username', this.param.username)
                            this.$router.push('/');
                        } else {
                            this.$message.error(res.msg);
                        }
                    });
                } else {
                    this.$message.error('请输入账号和密码');
                    return false;
                }
            });
        },
    },
};
</script>

<style scoped>
.login-wrap {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    padding: 32px;
    background:
        linear-gradient(135deg, rgba(15, 23, 42, 0.8), rgba(29, 78, 216, 0.45)),
        url(../../assets/img/login-bg.jpg) center/cover no-repeat;
}

.login-panel {
    display: grid;
    grid-template-columns: 1.2fr 0.9fr;
    width: min(1080px, 100%);
    min-height: 620px;
    overflow: hidden;
    border-radius: 32px;
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.18);
    box-shadow: 0 30px 80px rgba(15, 23, 42, 0.28);
    backdrop-filter: blur(20px);
}

.login-showcase {
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 48px 52px;
    color: #fff;
    background: linear-gradient(180deg, rgba(15, 23, 42, 0.28), rgba(15, 23, 42, 0.08));
}

.showcase-badge {
    display: inline-flex;
    align-items: center;
    width: fit-content;
    padding: 8px 14px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.14);
    font-size: 12px;
    letter-spacing: .08em;
    text-transform: uppercase;
}

.showcase-title {
    margin-top: 28px;
    font-size: 42px;
    line-height: 1.25;
    font-weight: 700;
}

.showcase-text {
    max-width: 420px;
    margin-top: 18px;
    font-size: 16px;
    line-height: 1.9;
    color: rgba(255, 255, 255, 0.78);
}

.showcase-metrics {
    display: flex;
    gap: 14px;
    flex-wrap: wrap;
    margin-top: 32px;
}

.metric-chip {
    display: flex;
    flex-direction: column;
    min-width: 110px;
    padding: 16px 18px;
    border-radius: 20px;
    background: rgba(255, 255, 255, 0.12);
    border: 1px solid rgba(255, 255, 255, 0.12);
}

.metric-chip-value {
    font-size: 22px;
    font-weight: 700;
}

.metric-chip-label {
    margin-top: 6px;
    font-size: 13px;
    color: rgba(255, 255, 255, 0.74);
}

.ms-login {
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 52px 46px;
    background: rgba(255, 255, 255, 0.92);
}

.ms-title-box {
    margin-bottom: 28px;
}

.ms-kicker {
    font-size: 13px;
    font-weight: 600;
    color: #2563eb;
}

.ms-title {
    margin-top: 10px;
    font-size: 30px;
    font-weight: 700;
    color: #0f172a;
}

.ms-subtitle {
    margin-top: 10px;
    font-size: 14px;
    color: #64748b;
}

.ms-content {
    padding: 0;
}

.login-hint {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 4px 0 18px;
    padding: 12px 14px;
    border-radius: 14px;
    background: #eff6ff;
    color: #1e3a8a;
    font-size: 13px;
}

.login-btn {
    text-align: center;
}

.login-btn button {
    width: 100%;
    height: 44px;
    margin-bottom: 10px;
    font-size: 15px;
    font-weight: 600;
}

::v-deep .el-input-group__prepend {
    background: #f8fafc;
    color: #475569;
}

@media (max-width: 960px) {
    .login-wrap {
        padding: 20px;
    }

    .login-panel {
        grid-template-columns: 1fr;
    }

    .login-showcase {
        padding: 36px 28px 24px;
    }

    .showcase-title {
        font-size: 30px;
    }

    .ms-login {
        padding: 32px 28px;
    }
}

@media (max-width: 640px) {
    .showcase-metrics {
        gap: 10px;
    }

    .metric-chip {
        min-width: calc(50% - 10px);
    }

    .login-hint {
        flex-direction: column;
        align-items: flex-start;
        gap: 6px;
    }
}

.login-tips {
    font-size: 12px;
    line-height: 30px;
    color: #fff;
}
</style>
