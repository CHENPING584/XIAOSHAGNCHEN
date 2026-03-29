<template>
    <div class="dashboard-page">
        <div class="overview-card mgb20">
            <div class="overview-main">
                <div class="overview-kicker">运营总览</div>
                <div class="overview-title">欢迎回来，{{ username }}</div>
                <div class="overview-subtitle">实时查看商城订单、收入、用户增长与库存风险。</div>
                <div class="overview-actions">
                    <div class="overview-action-item">
                        <span class="action-label">当前角色</span>
                        <span class="action-value">{{ role }}</span>
                    </div>
                    <div class="overview-action-item">
                        <span class="action-label">待发货</span>
                        <span class="action-value">{{ count.order_wait_send_count }}</span>
                    </div>
                    <div class="overview-action-item">
                        <span class="action-label">库存预警</span>
                        <span class="action-value">{{ count.product_stock_count || 0 }}</span>
                    </div>
                </div>
            </div>
            <div class="overview-side">
                <div class="overview-side-card">
                    <span class="side-label">累计成交额</span>
                    <span class="side-value">￥{{ formatAmount(count.order_real_price_count) }}</span>
                    <span class="side-desc">基于当前系统订单统计</span>
                </div>
                <div class="overview-side-card light">
                    <span class="side-label">今日订单</span>
                    <span class="side-value">{{ count.today_order_count }}</span>
                    <span class="side-desc">保持关注即时转化表现</span>
                </div>
            </div>
        </div>

        <div class="metric-grid mgb20">
            <el-card v-for="item in summaryCards" :key="item.title" shadow="hover" class="metric-card">
                <div class="metric-card-body" :class="item.className">
                    <div class="metric-card-top">
                        <div class="metric-icon">
                            <i :class="item.icon"></i>
                        </div>
                        <div class="metric-badge">{{ item.badge }}</div>
                    </div>
                    <div class="metric-info">
                        <div class="metric-title">{{ item.title }}</div>
                        <div class="metric-value">{{ item.prefix }}{{ item.value }}</div>
                        <div class="metric-desc">{{ item.desc }}</div>
                    </div>
                    <div class="metric-glow"></div>
                </div>
            </el-card>
        </div>

        <div class="stats-panel mgb20">
            <div class="stats-header">
                <div>
                    <div class="section-title">核心指标</div>
                    <div class="section-subtitle">帮助你快速掌握订单、优惠券与商品规模。</div>
                </div>
            </div>
            <div class="stats-grid">
                <div class="stats-item">
                    <el-statistic group-separator="," :value="count.order_count" title="系统订单总数"></el-statistic>
                </div>
                <div class="stats-item">
                    <el-statistic group-separator="," :value="count.coupon_use_count" title="优惠券使用数量"></el-statistic>
                </div>
                <div class="stats-item">
                    <el-statistic group-separator="," :value="count.coupon_use_price_count" :precision="2" prefix="￥"
                        title="优惠券使用总额"></el-statistic>
                </div>
                <div class="stats-item">
                    <el-statistic group-separator="," :value="count.order_wait_receive_count"
                        title="运送中订单量"></el-statistic>
                </div>
                <div class="stats-item">
                    <el-statistic group-separator="," :value="count.product_count" title="系统商品总数"></el-statistic>
                </div>
            </div>
        </div>

        <div class="chart-card">
            <div class="chart-header">
                <div>
                    <div class="section-title">30 天订单趋势</div>
                    <div class="section-subtitle">观察近期订单量变化，及时调整活动与库存策略。</div>
                </div>
                <div class="chart-meta">
                    <div class="chart-meta-item">
                        <span class="chart-meta-label">峰值订单</span>
                        <span class="chart-meta-value">{{ chartPeakValue }}</span>
                    </div>
                    <div class="chart-meta-item">
                        <span class="chart-meta-label">日均订单</span>
                        <span class="chart-meta-value">{{ chartAverageValue }}</span>
                    </div>
                </div>
            </div>
            <div class="schart-box" ref="canvas"></div>
        </div>
    </div>
</template>

<script>
import { getHomeCount, getStatistics } from '../../api/index';
export default {
    name: 'basecharts',
    data() {
        return {
            name: localStorage.getItem('ms_username'),
            chart: null,
            resizeHandler: null,
            count: {
                today_order_count: 0,
                order_real_price_count: 0,
                today_user_count: 0,
                order_wait_send_count: 0,
                order_real_price_count: 0
            },
            countData: [],
            options2: {
                backgroundColor: 'transparent',
                xAxis: {
                    type: 'category',
                    data: [],
                    name: '日期',
                    boundaryGap: false,
                    axisLine: {
                        lineStyle: {
                            color: 'rgba(148, 163, 184, 0.35)'
                        }
                    },
                    axisLabel: {
                        color: 'rgba(226, 232, 240, 0.72)'
                    },
                    axisTick: {
                        show: false
                    }
                },
                yAxis: {
                    type: 'value',
                    name: '订单数量',
                    minInterval: 1,
                    axisLine: {
                        show: false
                    },
                    axisLabel: {
                        color: 'rgba(226, 232, 240, 0.72)'
                    },
                    splitLine: {
                        lineStyle: {
                            color: 'rgba(148, 163, 184, 0.12)'
                        }
                    },
                    nameTextStyle: {
                        color: 'rgba(226, 232, 240, 0.68)'
                    }
                },
                series: [
                    {
                        name: '订单数量',
                        data: [],
                        type: 'line',
                        smooth: true,
                        symbol: 'circle',
                        symbolSize: 8,
                        showSymbol: false,
                        lineStyle: {
                            width: 4,
                            color: '#38bdf8'
                        },
                        itemStyle: {
                            color: '#38bdf8',
                            borderColor: '#ffffff',
                            borderWidth: 2
                        },
                        areaStyle: {
                            color: 'rgba(56, 189, 248, 0.18)'
                        },
                        label: {
                            show: false,
                            position: 'top',
                            textStyle: {
                                fontSize: 20
                            }
                        }
                    }
                ],
                tooltip: {
                    trigger: 'axis',
                    axisPointer: {
                        type: 'cross',
                        label: {
                            backgroundColor: '#0f172a'
                        }
                    },
                    backgroundColor: 'rgba(15, 23, 42, 0.92)',
                    borderColor: 'rgba(56, 189, 248, 0.28)',
                    borderWidth: 1,
                    textStyle: {
                        color: '#e2e8f0'
                    }
                },
                grid: {
                    left: 24,
                    right: 24,
                    bottom: 24,
                    top: 54,
                    containLabel: true
                },
                title: {
                    show: false,
                    text: '近30天订单数量变化趋势图',
                    left: 20,
                    top: 20
                },
            }
        };
    },
    computed: {
        role() {
            return this.name === 'admin' ? '超级管理员' : '普通用户';
        },
        username() {
            return this.name || '管理员';
        },
        chartPeakValue() {
            if (!this.countData.length) {
                return 0;
            }
            return Math.max(...this.countData.map(item => Number(item.count || 0)));
        },
        chartAverageValue() {
            if (!this.countData.length) {
                return 0;
            }
            const total = this.countData.reduce((sum, item) => sum + Number(item.count || 0), 0);
            return Math.round(total / this.countData.length);
        },
        summaryCards() {
            return [
                {
                    title: '今日新增订单数',
                    value: this.count.today_order_count,
                    icon: 'el-icon-lx-shop',
                    className: 'orange',
                    badge: '订单',
                    desc: '追踪今日新增订单变化'
                },
                {
                    title: '今日订单实付总额',
                    value: this.formatAmount(this.count.today_order_real_price_count),
                    icon: 'el-icon-lx-notice',
                    className: 'green',
                    prefix: '￥',
                    badge: '收入',
                    desc: '查看今日成交金额表现'
                },
                {
                    title: '今日注册用户数',
                    value: this.count.today_user_count,
                    icon: 'el-icon-lx-friendadd',
                    className: 'blue',
                    badge: '用户',
                    desc: '观察今日用户增长情况'
                },
                {
                    title: '待发货数量',
                    value: this.count.order_wait_send_count,
                    icon: 'el-icon-lx-exit',
                    className: 'amber',
                    badge: '履约',
                    desc: '优先处理待发货订单'
                },
                {
                    title: '订单实付总额',
                    value: this.formatAmount(this.count.order_real_price_count),
                    icon: 'el-icon-lx-recharge',
                    className: 'rose',
                    prefix: '￥',
                    badge: '累计',
                    desc: '掌握整体订单收入规模'
                }
            ];
        }
    },
    created() {
        getHomeCount().then(res => {
            this.count = res.data
            if (this.count.product_stock_count > 0) {
                this.$alert(`有${this.count.product_stock_count}个商品规格库存低于10，请及时补充库存`, '标题名称', {
                    confirmButtonText: '确定',
                });
            }
        });
        getStatistics().then(res => {
            this.countData = res.data || [];
            this.options2.xAxis.data = this.countData.map(item => item.date);
            this.options2.series[0].data = this.countData.map(item => item.count);
            this.renderChart();
        })
    },
    mounted() {
        this.$nextTick(() => {
            this.renderChart();
        });
    },
    beforeDestroy() {
        if (this.resizeHandler) {
            window.removeEventListener('resize', this.resizeHandler);
        }
        if (this.chart) {
            this.chart.dispose();
            this.chart = null;
        }
    },
    methods: {
        formatAmount(value) {
            return Number(value || 0).toLocaleString('zh-CN', {
                minimumFractionDigits: 0,
                maximumFractionDigits: 2
            });
        },
        renderChart() {
            if (!this.$refs.canvas) {
                return;
            }
            if (!this.chart) {
                this.chart = this.$echarts.init(this.$refs.canvas);
            }
            this.chart.setOption(this.options2, true);
            if (!this.resizeHandler) {
                this.resizeHandler = () => {
                    if (this.chart) {
                        this.chart.resize();
                    }
                };
                window.addEventListener('resize', this.resizeHandler);
            }
        }
    }
};
</script>


<style scoped>
.dashboard-page {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.overview-card {
    display: flex;
    justify-content: space-between;
    gap: 24px;
    padding: 28px 32px;
    border-radius: 28px;
    background: linear-gradient(135deg, #0f172a 0%, #1d4ed8 55%, #38bdf8 100%);
    color: #fff;
    box-shadow: 0 22px 48px rgba(37, 99, 235, 0.22);
}

.overview-main {
    flex: 1;
}

.overview-kicker {
    font-size: 13px;
    letter-spacing: .12em;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.72);
}

.overview-title {
    margin-top: 12px;
    font-size: 32px;
    font-weight: 700;
}

.overview-subtitle {
    max-width: 520px;
    margin-top: 10px;
    font-size: 15px;
    line-height: 1.8;
    color: rgba(255, 255, 255, 0.8);
}

.overview-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
    margin-top: 24px;
}

.overview-action-item {
    display: flex;
    flex-direction: column;
    min-width: 120px;
    padding: 14px 18px;
    border-radius: 18px;
    background: rgba(255, 255, 255, 0.12);
    border: 1px solid rgba(255, 255, 255, 0.12);
    backdrop-filter: blur(10px);
}

.action-label {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.72);
}

.action-value {
    margin-top: 8px;
    font-size: 20px;
    font-weight: 700;
}

.overview-side {
    display: flex;
    flex-direction: column;
    gap: 14px;
    width: 280px;
}

.overview-side-card {
    display: flex;
    flex-direction: column;
    padding: 18px 20px;
    border-radius: 20px;
    background: rgba(15, 23, 42, 0.22);
    border: 1px solid rgba(255, 255, 255, 0.12);
}

.overview-side-card.light {
    background: rgba(255, 255, 255, 0.14);
}

.side-label {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.7);
}

.side-value {
    margin-top: 10px;
    font-size: 28px;
    font-weight: 700;
}

.side-desc {
    margin-top: 6px;
    font-size: 12px;
    color: rgba(255, 255, 255, 0.72);
}

.metric-grid {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 18px;
}

.metric-card {
    overflow: hidden;
    background: transparent !important;
    border: 0 !important;
    box-shadow: none !important;
}

.metric-card-body {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 18px;
    min-height: 184px;
    padding: 22px;
    border-radius: 20px;
    overflow: hidden;
    border: 1px solid rgba(71, 85, 105, 0.28);
    box-shadow: 0 22px 44px rgba(15, 23, 42, 0.2);
}

.metric-card-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
}

.metric-badge {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 6px 12px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 600;
    color: #cbd5e1;
    background: rgba(15, 23, 42, 0.36);
    backdrop-filter: blur(8px);
}

.metric-icon {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 58px;
    height: 58px;
    border-radius: 20px;
    color: #fff;
    font-size: 26px;
    box-shadow: 0 18px 26px rgba(15, 23, 42, 0.16);
}

.metric-info {
    position: relative;
    z-index: 1;
    width: 100%;
}

.metric-value {
    margin-top: 10px;
    font-size: 34px;
    font-weight: 700;
    color: #f8fafc;
    line-height: 1.1;
}

.metric-title {
    font-size: 15px;
    font-weight: 600;
    color: rgba(226, 232, 240, 0.92);
}

.metric-desc {
    margin-top: 8px;
    font-size: 13px;
    line-height: 1.7;
    color: rgba(203, 213, 225, 0.78);
}

.metric-glow {
    position: absolute;
    right: -32px;
    top: -30px;
    width: 120px;
    height: 120px;
    border-radius: 50%;
    opacity: 0.35;
    filter: blur(2px);
}

.metric-card:hover .metric-card-body {
    transform: translateY(-4px);
    box-shadow: 0 28px 50px rgba(15, 23, 42, 0.28);
    transition: transform .25s ease, box-shadow .25s ease;
}

.blue.metric-card-body {
    background: linear-gradient(135deg, #0f172a 0%, #102a43 100%);
}

.green.metric-card-body {
    background: linear-gradient(135deg, #052e2b 0%, #134e4a 100%);
}

.orange.metric-card-body {
    background: linear-gradient(135deg, #431407 0%, #7c2d12 100%);
}

.amber.metric-card-body {
    background: linear-gradient(135deg, #3f2b05 0%, #78350f 100%);
}

.rose.metric-card-body {
    background: linear-gradient(135deg, #3f0d22 0%, #831843 100%);
}

.blue .metric-icon {
    background: linear-gradient(135deg, #3b82f6, #2563eb);
}

.blue .metric-glow {
    background: radial-gradient(circle, rgba(59, 130, 246, 0.24) 0%, rgba(59, 130, 246, 0) 70%);
}

.green .metric-icon {
    background: linear-gradient(135deg, #22c55e, #16a34a);
}

.green .metric-glow {
    background: radial-gradient(circle, rgba(34, 197, 94, 0.24) 0%, rgba(34, 197, 94, 0) 70%);
}

.orange .metric-icon {
    background: linear-gradient(135deg, #f97316, #ea580c);
}

.orange .metric-glow {
    background: radial-gradient(circle, rgba(249, 115, 22, 0.24) 0%, rgba(249, 115, 22, 0) 70%);
}

.amber .metric-icon {
    background: linear-gradient(135deg, #f59e0b, #d97706);
}

.amber .metric-glow {
    background: radial-gradient(circle, rgba(245, 158, 11, 0.24) 0%, rgba(245, 158, 11, 0) 70%);
}

.rose .metric-icon {
    background: linear-gradient(135deg, #fb7185, #e11d48);
}

.rose .metric-glow {
    background: radial-gradient(circle, rgba(244, 114, 182, 0.24) 0%, rgba(244, 114, 182, 0) 70%);
}

.stats-panel,
.chart-card {
    padding: 24px 26px;
    border-radius: 24px;
    background: rgba(255, 255, 255, 0.92);
    border: 1px solid rgba(226, 232, 240, 0.85);
    box-shadow: 0 18px 40px rgba(15, 23, 42, 0.08);
}

.chart-card {
    position: relative;
    overflow: hidden;
    background:
        radial-gradient(circle at top right, rgba(56, 189, 248, 0.18), rgba(56, 189, 248, 0) 24%),
        linear-gradient(135deg, #0f172a 0%, #111c44 55%, #102a43 100%);
    border: 1px solid rgba(56, 189, 248, 0.14);
    box-shadow: 0 22px 48px rgba(15, 23, 42, 0.24);
}

.stats-header,
.chart-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
}

.chart-header {
    gap: 18px;
}

.section-title {
    font-size: 20px;
    font-weight: 700;
    color: #0f172a;
}

.section-subtitle {
    margin-top: 6px;
    font-size: 13px;
    color: #64748b;
}

.chart-card .section-title {
    color: #f8fafc;
}

.chart-card .section-subtitle {
    color: rgba(203, 213, 225, 0.72);
}

.chart-meta {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
}

.chart-meta-item {
    display: flex;
    flex-direction: column;
    min-width: 108px;
    padding: 10px 14px;
    border-radius: 16px;
    background: rgba(15, 23, 42, 0.36);
    border: 1px solid rgba(148, 163, 184, 0.16);
}

.chart-meta-label {
    font-size: 12px;
    color: rgba(203, 213, 225, 0.7);
}

.chart-meta-value {
    margin-top: 6px;
    font-size: 22px;
    font-weight: 700;
    color: #f8fafc;
}

.stats-grid {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 18px;
}

.stats-item {
    padding: 18px 16px;
    border-radius: 18px;
    background: #f8fafc;
    border: 1px solid rgba(226, 232, 240, 0.95);
}

.schart-box {
    height: 520px;
    width: 100%;
}

@media (max-width: 1600px) {
    .metric-grid,
    .stats-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
    }
}

@media (max-width: 1200px) {
    .overview-card {
        flex-direction: column;
    }

    .overview-side {
        width: 100%;
        flex-direction: row;
    }

    .metric-grid,
    .stats-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@media (max-width: 768px) {
    .overview-card,
    .stats-panel,
    .chart-card {
        padding: 20px;
    }

    .overview-title {
        font-size: 24px;
    }

    .overview-side {
        flex-direction: column;
    }

    .chart-header {
        flex-direction: column;
        align-items: flex-start;
    }

    .metric-grid,
    .stats-grid {
        grid-template-columns: repeat(1, minmax(0, 1fr));
    }

    .metric-card-body {
        min-height: 156px;
    }

    .metric-value {
        font-size: 30px;
    }
}
