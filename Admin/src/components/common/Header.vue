<template>
    <div class="header">
        <div class="header-left">
            <div class="collapse-btn" @click="collapseChage">
                <i v-if="!collapse" class="el-icon-s-fold"></i>
                <i v-else class="el-icon-s-unfold"></i>
            </div>
            <div class="brand-box">
                <div class="logo">商城运营后台</div>
                <div class="sub-logo">订单、商品、用户一体化管理</div>
            </div>
        </div>
        <div class="header-right">
            <div class="header-user-con">
                <div class="header-date">
                    <span class="date-label">今日</span>
                    <span class="date-value">{{ todayText }}</span>
                </div>
                <div class="btn-fullscreen message" @click="showMessage">
                    <el-tooltip effect="dark" content="系统消息" placement="bottom">
                        <el-badge :hidden="readCount == 0" :value="readCount" class="custom-badge">
                            <i class="el-icon-message-solid"></i>
                        </el-badge>
                    </el-tooltip>
                </div>
                <div class="btn-fullscreen" @click="handleFullScreen">
                    <el-tooltip effect="dark" :content="fullscreen ? `取消全屏` : `全屏`" placement="bottom">
                        <i class="el-icon-rank"></i>
                    </el-tooltip>
                </div>
                <div class="user-avator">
                    <img src="../../assets/img/img.jpg" />
                </div>
                <el-dropdown class="user-name" trigger="click" @command="handleCommand">
                    <span class="el-dropdown-link">
                        <span class="user-role">管理员</span>
                        <span class="user-text">{{ username }}</span>
                        <i class="el-icon-caret-bottom arrow"></i>
                    </span>
                    <el-dropdown-menu slot="dropdown">
                        <el-dropdown-item divided command="loginout">退出登录</el-dropdown-item>
                    </el-dropdown-menu>
                </el-dropdown>
            </div>
        </div>

        <el-drawer size="500px" title="系统消息" @opened="msgopen" :visible.sync="show" direction="rtl">
            <template slot="title">
                <span class="title">系统消息</span>
                <div class="clear" @click="allClear">
                    <img src="../../assets/img/clear.png" alt="">
                    <span>全部已读</span>
                </div>
            </template>
            <span class="nono" v-if="list.length == 0">还没有系统消息</span>
            <div class="messageBox" ref="messageBox">
                <div class="msgitem" v-for="(item, index) in list" :key="index">
                    <div class="item-title">
                        <el-tag size="mini" :type="item.type == 'error' ? 'danger' : item.type">{{ item.title }}</el-tag>
                        <span class="time">{{ item.create_time }}</span>
                    </div>
                    <div class="msg-content">
                        <span class="copy" @click="copy(item.copy)">{{ item.copy }}</span>
                        <span class="con">{{ item.content }}</span>
                    </div>
                    <div class="isread" v-if="item.isread == 0"></div>
                    <span class="readok" @click="readok(item.id)" v-if="item.isread == 0">标记已读</span>
                </div>
                <span class="more" v-if="query.total > 10">{{ allLoaded ? '没有更多消息了' : loading ? '加载中' : '上滑加载更多' }}</span>
            </div>
        </el-drawer>
    </div>
</template>
<script>
import bus from '../common/bus';
import { getUnreadMessage, getMessageList, readMessage } from '../../api/index.js'
export default {
    data() {
        return {
            collapse: false,
            fullscreen: false,
            name: '管理员',
            message: 2,
            show: false,
            readCount: 0,
            query: {
                page: 1,
                limit: 10,
                total: 0
            },
            list: [],
            loading: false,  // 是否正在加载数据
            allLoaded: false,  // 是否已经加载完所有数据
        };
    },
    computed: {
        username() {
            let username = localStorage.getItem('ms_username');
            return username ? username : this.name;
        },
        todayText() {
            const now = new Date();
            const month = `${now.getMonth() + 1}`.padStart(2, '0');
            const day = `${now.getDate()}`.padStart(2, '0');
            return `${month}-${day}`;
        }
    },
    methods: {
        // 用户名下拉菜单选择事件
        handleCommand(command) {
            if (command == 'loginout') {
                localStorage.removeItem('token');
                this.$router.push('/login');
            }
        },
        // 侧边栏折叠
        collapseChage() {
            this.collapse = !this.collapse;
            bus.$emit('collapse', this.collapse);
        },
        // 全屏事件
        handleFullScreen() {
            let element = document.documentElement;
            if (this.fullscreen) {
                if (document.exitFullscreen) {
                    document.exitFullscreen();
                } else if (document.webkitCancelFullScreen) {
                    document.webkitCancelFullScreen();
                } else if (document.mozCancelFullScreen) {
                    document.mozCancelFullScreen();
                } else if (document.msExitFullscreen) {
                    document.msExitFullscreen();
                }
            } else {
                if (element.requestFullscreen) {
                    element.requestFullscreen();
                } else if (element.webkitRequestFullScreen) {
                    element.webkitRequestFullScreen();
                } else if (element.mozRequestFullScreen) {
                    element.mozRequestFullScreen();
                } else if (element.msRequestFullscreen) {
                    // IE11
                    element.msRequestFullscreen();
                }
            }
            this.fullscreen = !this.fullscreen;
        },
        msgopen() {
            this.$refs.messageBox.addEventListener('scroll', this.handleScroll);
        },
        showMessage() {
            getMessageList(this.query).then(res => {
                if (res.code = 200) {
                    this.list = res.data
                    this.query.total = res.total

                    this.show = true
                } else {
                    this.$message.error('系统错误')
                }
            })
        },
        beforeDestroy() {
            // 移除滚动事件监听器
            this.$refs.messageBox.removeEventListener('scroll', this.handleScroll);
        },
        allClear() {
            this.$confirm('是否将所有消息标记为已读?', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                //获取this.list中所有isread=0的id
                let ids = this.list.filter(item => item.isread == 0).map(item => item.id)
                readMessage(ids.join(',')).then(res => {
                    if (res.code == 200) {
                        this.$message.success('操作成功')
                        this.readCount = 0
                        getMessageList(this.query).then(res => {
                            if (res.code = 200) {
                                this.list = res.data
                            } else {
                                this.$message.error('系统错误')
                            }
                        })
                    } else {
                        this.$message.error(res.msg)
                    }
                })
            })
        },
        handleScroll() {
            // 如果正在加载数据，或者已经加载完所有数据，就直接返回
            if (this.loading || this.allLoaded) {
                return;
            }

            // 检查是否已经滚动到底部
            let scrollTop = this.$refs.messageBox.scrollTop;
            let scrollHeight = this.$refs.messageBox.scrollHeight;
            let clientHeight = this.$refs.messageBox.clientHeight;

            if (scrollTop + clientHeight >= scrollHeight) {
                // 如果已经滚动到底部，就加载更多数据
                this.loadMoreData();
            }
        },
        loadMoreData() {
            if (this.list.length < this.query.total) {
                this.loading = true;
                this.query.page++
                getMessageList(this.query).then(res => {
                    if (res.code = 200) {
                        this.list = this.list.concat(res.data)
                        this.loading = false
                    } else {
                        this.$message.error('系统错误')
                    }
                })
                return
            } else {
                this.allLoaded = true
            }
            // 加载更多数据的逻辑...
            // 注意：你需要在数据加载完毕后将this.loading设置为false
            // 如果已经加载完所有数据，你需要将this.allLoaded设置为true
        },
        copy(test) {
            let input = document.createElement('input');
            input.value = test;
            document.body.appendChild(input);
            input.select();
            document.execCommand('copy');
            document.body.removeChild(input);
            this.$message.success('复制成功')
        },
        readok(id) {
            readMessage(id).then(res => {
                if (res.code == 200) {
                    this.$message.success('操作成功')
                    this.readCount--
                    //找到当前id的索引，修改isread为1
                    let index = this.list.findIndex(item => item.id == id)
                    this.list[index].isread = 1

                } else {
                    this.$message.error(res.msg)
                }
            })
        }
    },
    mounted() {

        if (document.body.clientWidth < 1500) {
            this.collapseChage();
        }
        getUnreadMessage().then(res => {
            this.readCount = res.data;
            if (this.readCount > 0) {
                this.$notify({
                    title: '提示',
                    message: `您有${this.readCount}条未读消息`,
                    type: 'warning',
                    offset: 60
                });
            }
        });
        //轮询获取未读消息
        setInterval(() => {
            getUnreadMessage().then(res => {
                this.readCount = res.data;
                if (this.readCount > 0) {
                    this.$notify({
                        title: '提示',
                        message: `您有${this.readCount}条未读消息`,
                        type: 'warning',
                        offset: 60
                    });
                }
            });
        }, 60000);
    }
};
</script>
<style scoped>
.header {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    height: 70px;
    padding: 0 24px 0 8px;
    background: linear-gradient(135deg, #0f172a 0%, #1d4ed8 55%, #38bdf8 100%);
    box-shadow: 0 16px 36px rgba(15, 23, 42, 0.18);
    color: #fff;
}

.header-left {
    display: flex;
    align-items: center;
    gap: 14px;
}

.collapse-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 42px;
    height: 42px;
    border-radius: 14px;
    cursor: pointer;
    background: rgba(255, 255, 255, 0.14);
    border: 1px solid rgba(255, 255, 255, 0.14);
    transition: all .3s ease;
}

.collapse-btn:hover {
    background: rgba(255, 255, 255, 0.22);
    transform: translateY(-1px);
}

.brand-box {
    display: flex;
    flex-direction: column;
    justify-content: center;
}

.header .logo {
    font-size: 22px;
    font-weight: 600;
    line-height: 1.2;
}

.sub-logo {
    margin-top: 4px;
    font-size: 12px;
    letter-spacing: .08em;
    color: rgba(255, 255, 255, 0.72);
}

.header-right {
    display: flex;
    align-items: center;
}

.header-user-con {
    display: flex;
    align-items: center;
    gap: 14px;
}

::v-deep .el-badge__content {
    border-color: #fff !important;
    background: linear-gradient(135deg, #ef4444, #f97316) !important;
}

.btn-fullscreen {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 42px;
    height: 42px;
    text-align: center;
    border-radius: 14px;
    cursor: pointer;
    background: rgba(255, 255, 255, 0.14);
    border: 1px solid rgba(255, 255, 255, 0.14);
    transition: all .3s ease;
}

.btn-fullscreen:hover {
    background: rgba(255, 255, 255, 0.22);
    transform: translateY(-1px);
}

.btn-fullscreen i {
    color: #fff;
    font-size: 18px;
}

.message {
    position: relative;
}

.header-date {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    justify-content: center;
    min-width: 72px;
    padding: 0 4px;
}

.date-label {
    font-size: 11px;
    letter-spacing: .08em;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.7);
}

.date-value {
    font-size: 16px;
    font-weight: 600;
}

.user-avator img {
    display: block;
    width: 42px;
    height: 42px;
    border-radius: 50%;
    border: 2px solid rgba(255, 255, 255, 0.34);
    box-shadow: 0 10px 24px rgba(15, 23, 42, 0.18);
}

.el-dropdown-link {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 14px;
    border-radius: 16px;
    background: rgba(255, 255, 255, 0.12);
    color: #fff;
    cursor: pointer;
    transition: all .3s ease;
}

.el-dropdown-link:hover {
    background: rgba(255, 255, 255, 0.2);
}

.user-role {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 54px;
    height: 24px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.18);
    font-size: 12px;
}

.user-text {
    font-weight: 600;
}

.arrow {
    font-size: 12px;
}

.el-dropdown-menu__item {
    text-align: center;
}

.clear {
    display: flex;
    align-items: center;
    font-size: 15px;
    color: #409EFF;
    cursor: pointer;
    padding-right: 25px;
}

.clear img {
    width: 15px;
    height: 15px;
    display: block;
    margin-right: 5px;
    position: relative;
    top: 2px;
}

.nono {
    display: block;
    text-align: center;
    color: #aaa;
    font-size: 14px;
    width: 100%;
    margin-top: 80px;
}

.messageBox {
    width: 100%;
    background: #f8fafc;
    height: 100%;
    overflow: auto;
}

.more {
    display: block;
    text-align: center;
    color: #aaa;
    font-size: 14px;
    width: 100%;
    margin-top: 10px;
    margin-bottom: 10px;
}

.msgitem {
    border-bottom: 1px solid rgb(231, 234, 239);
    padding: 30px 20px 20px 28px;
    position: relative;
}

.msgitem:hover {
    background: rgb(231, 234, 239);
}

.msgitem:hover>.readok {
    display: block;
}

.msgitem .item-title {
    display: flex;
    align-items: center;
    width: 100%;
    margin-bottom: 6px;
}

.item-title .time {
    font-size: 14px;
    color: #aaa;
    display: block;
    margin-left: 10px;
}

.msgitem .msg-content {
    font-size: 15px;
    color: #333;
    display: block;
    line-height: 24px;
    margin-left: 10px;
}

.msg-content .copy {
    cursor: pointer;
    /* 蓝色下划线 */
    text-decoration: underline;
    color: #409EFF;
    display: inline-block;
}

.msgitem .isread {
    position: absolute;
    width: 10px;
    height: 10px;
    border-radius: 100%;
    background: red;
    top: 35px;
    left: 10px;
}

.readok {
    font-size: 14px;
    color: #409EFF;
    cursor: pointer;
    position: absolute;
    right: 20px;
    top: 30px;
    display: none;
}
</style>
