<template>
    <div class="sidebar" :class="{ collapsed: collapse }">
        <div class="sidebar-panel">
            <div class="sidebar-title" v-if="!collapse">
                <div class="sidebar-title-main">工作台导航</div>
                <div class="sidebar-title-sub">快速进入核心运营模块</div>
            </div>
            <el-menu class="sidebar-el-menu" :default-active="onRoutes" :collapse="collapse"
                background-color="transparent" text-color="#cbd5e1" active-text-color="#ffffff" router>
            <template v-for="item in items">
                <template v-if="item.subs">
                    <el-submenu :index="item.index" :key="item.index">
                        <template slot="title">
                            <i :class="item.icon"></i>
                            <span slot="title">{{ item.title }}</span>
                        </template>
                        <template v-for="subItem in item.subs">
                            <el-submenu v-if="subItem.subs" :index="subItem.index" :key="subItem.index">
                                <template slot="title">{{ subItem.title }}</template>
                                <el-menu-item v-for="(threeItem, i) in subItem.subs" :key="i" :index="threeItem.index">
                                    <span style="padding-left:22px;">{{ threeItem.title }}</span>
                                </el-menu-item>
                            </el-submenu>
                            <el-menu-item v-else :index="subItem.index" :key="subItem.title">
                                <span style="padding-left:22px;">{{ subItem.title }}</span></el-menu-item>
                        </template>
                    </el-submenu>
                </template>
                <template v-else>
                    <el-menu-item :index="item.index" :key="item.index">
                        <i :class="item.icon"></i>
                        <span slot="title">{{ item.title }}</span>
                    </el-menu-item>
                </template>
            </template>
            </el-menu>
        </div>
    </div>
</template>

<script>
import bus from '../common/bus';
export default {
    data() {
        return {
            collapse: false,
            items: [
                {
                    icon: 'el-icon-lx-home',
                    index: 'dashboard',
                    title: '系统首页'
                },
                {
                    icon: 'el-icon-lx-people',
                    index: 'userAdmin',
                    title: '用户管理',
                    subs: [
                        {
                            index: 'userList',
                            title: '用户列表'
                        },
                        {
                            index: 'receivingAddress',
                            title: '收货地址'
                        },
                        {
                            index: 'shoppingCart',
                            title: '购物车'
                        },
                    ]
                },
                {
                    icon: 'el-icon-lx-file',
                    index: 'classification',
                    title: '商品分类'
                },
                {
                    icon: 'el-icon-present',
                    index: 'commodity',
                    title: '商品管理',
                    subs: [
                        {
                            index: 'commodityList',
                            title: '商品列表'
                        },
                        {
                            index: 'commodityAdd',
                            title: '发布商品'
                        },
                        {
                            index: 'commodityReviews',
                            title: '商品评价'
                        }
                    ]
                },
                {
                    icon: 'el-icon-lx-calendar',
                    index: 'order',
                    title: '系统订单'
                },
                {
                    icon: 'el-icon-lx-redpacket',
                    index: 'coupon',
                    title: '优惠券'
                },
                {
                    icon: 'el-icon-lx-settings',
                    index: 'system',
                    title: '系统设置',
                    subs: [
                        {
                            index: 'systemInfo',
                            title: '系统信息'
                        },
                        {
                            index: 'systemAdmin',
                            title: '管理员'
                        },
                    ]
                }
            ]
        };
    },
    computed: {
        onRoutes() {
            return this.$route.path.replace('/', '');
        }
    },
    created() {
        // 通过 Event Bus 进行组件间通信，来折叠侧边栏
        bus.$on('collapse', msg => {
            this.collapse = msg;
            bus.$emit('collapse-content', msg);
        });
    }
};
</script>

<style scoped>
.sidebar {
    display: block;
    position: absolute;
    left: 16px;
    top: 86px;
    bottom: 16px;
    z-index: 30;
    width: 250px;
    overflow-y: auto;
    transition: width .3s ease;
}

.sidebar.collapsed {
    width: 72px;
}

.sidebar::-webkit-scrollbar {
    width: 0;
}

.sidebar-panel {
    min-height: 100%;
    padding: 18px 14px;
    border-radius: 24px;
    background: linear-gradient(180deg, #0f172a 0%, #172554 50%, #1e293b 100%);
    box-shadow: 0 22px 48px rgba(15, 23, 42, 0.24);
}

.sidebar.collapsed .sidebar-panel {
    padding: 18px 8px;
}

.sidebar-title {
    margin-bottom: 14px;
    padding: 4px 10px 14px;
    border-bottom: 1px solid rgba(148, 163, 184, 0.18);
}

.sidebar-title-main {
    font-size: 16px;
    font-weight: 600;
    color: #f8fafc;
}

.sidebar-title-sub {
    margin-top: 6px;
    font-size: 12px;
    color: rgba(203, 213, 225, 0.72);
}

.sidebar-el-menu:not(.el-menu--collapse) {
    width: 222px;
}

.sidebar-el-menu {
    border-right: 0;
}

.sidebar>ul {
    height: 100%;
}

::v-deep .el-menu {
    border-right: 0;
}

::v-deep .el-menu-item,
::v-deep .el-submenu__title {
    height: 46px;
    line-height: 46px;
    margin-bottom: 8px;
    border-radius: 14px;
    transition: all .3s ease;
}

::v-deep .el-menu-item:hover,
::v-deep .el-submenu__title:hover {
    background: rgba(59, 130, 246, 0.18) !important;
    color: #fff !important;
}

::v-deep .el-menu-item.is-active {
    background: linear-gradient(90deg, rgba(37, 99, 235, 0.96), rgba(14, 165, 233, 0.96)) !important;
    box-shadow: 0 12px 22px rgba(37, 99, 235, 0.28);
}

::v-deep .el-submenu .el-menu-item {
    min-width: auto;
    margin: 6px 0 0;
    color: #cbd5e1 !important;
    background: rgba(255, 255, 255, 0.06) !important;
}

::v-deep .el-submenu .el-menu {
    padding-top: 6px;
    background: rgba(15, 23, 42, 0.24) !important;
    border-radius: 16px;
}

::v-deep .el-menu-item [class^="el-icon"],
::v-deep .el-submenu__title [class^="el-icon"] {
    margin-right: 12px;
    font-size: 16px;
}
</style>
