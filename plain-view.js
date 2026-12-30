/* Short explanations and question-specific word meanings. Keep formal derivations intact. */
(()=>{
'use strict';
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const words=[
 ['贝叶斯公式|贝叶斯','有了新消息，再算原来的事有多可能。把两件事同时发生的概率，除以收到这条消息的概率。'],
 ['全概率公式','先按情况分组。每组出现的概率乘以该组的成功率，再把结果加起来。'],
 ['容斥原理|容斥','两组人数直接相加会把同时在两组的人算两次。减掉一次重复的人数，就能算出总人数。'],
 ['加权平均','不同数占的份数可以不同。2 有三份，6 有一份，平均就是 (2×3＋6)÷4＝3。'],
 ['等比数列','后一项总是前一项乘同一个数。比如 8、4、2、1，每次都乘 1/2。'],
 ['几乎必然','指发生的概率为 1。比如一直独立地抛公平硬币，最终会出现正面。'],
 ['有界鞅','已知到目前为止的信息，下一步的平均值等于当前值，而且整个过程始终在固定范围内。'],
 ['正规方程','做最小二乘时，让误差向量与每一列都垂直，写成方程就是 XᵀXβ＝Xᵀy。'],
 ['矩阵乘法','左边取一行，右边取一列。对应数字相乘后加起来，比如 (1,2) 乘 (3,4)ᵀ 得 11。'],
 ['均值回复','数值偏高时倾向于回落，偏低时倾向于上升。单次变化仍有随机性。'],
 ['反向浮息债','利息随参考利率反向变动。比如票面年利率为 16%−r，r 越高，拿到的利息就越少。'],
 ['浮息债|浮动利率债券','利率会定期重设，之后的利息随参考利率而变。'],
 ['固定债|固定利率债券','发行时就约好了票面利率。比如面值 100，年息 8%，每半年付 4。'],
 ['上界','一个保证不会超过的数。比如骰子最大掷出 6，6 和 7 都是上界，6 更紧。'],
 ['下界','一个保证不会低于的数。比如骰子最小掷出 1，0 和 1 都是下界，1 更紧。'],
 ['平方差公式|平方差','先平方，再相减。比如 5²−3²＝16，也能算成 (5＋3)×(5−3)＝16。'],
 ['积分因子','把方程两边都乘上它，就能把左边合成一个乘积的导数。比如 xy′＋y 就是 (xy)′。'],
 ['高斯–马尔可夫定理|高斯–马尔可夫条件|高斯-马尔可夫定理','这个定理比较回归估计的精度。在它的条件下，最小二乘法在线性无偏估计中方差最小。'],
 ['无偏估计|无偏','同样的实验做很多次，每次估计可能偏高或偏低。这些估计值的期望等于真值，就叫无偏。'],
 ['残差','实测值减去预测值。比如实际卖了 8 箱，预测卖 6 箱，残差就是 2。'],
 ['单位向量','长度为 1 的向量。比如 (3,4) 长 5，两个数各除以 5，就得到 (3/5,4/5)。'],
 ['上三角矩阵','从左上到右下的对角线下方全是 0。解方程时可以先算最后一行，再往上代。'],
 ['对角矩阵','只有从左上到右下那条对角线可以有非零的数，其余位置都是 0。'],
 ['对角元','矩阵里从左上到右下那条对角线上的数。比如第一行第一个、第二行第二个。'],
 ['单位矩阵','主对角线全是 1，其余全是 0。乘上它，原来的向量或矩阵不变。'],
 ['QR 分解|QR','把矩阵写成 Q 乘 R。Q 的各列长为 1，彼此垂直。R 的主对角线下方全是 0。'],
 ['LU 分解|LU','把矩阵拆成下三角矩阵 L 乘上三角矩阵 U。解方程时分两次算，先从上往下，再从下往上。'],
 ['极坐标','用离原点多远、往哪个方向来表示位置。比如点 (0,2) 距离原点 2，方向是正上方。'],
 ['条件期望|条件均值','只把符合已知条件的结果拿来算平均。比如公平骰子已知掷出偶数，就把 2、4、6 平均，得到 4。'],
 ['条件方差','只看符合条件的结果，算它们在这组平均数周围有多分散。比如只看晴天的到货量。'],
 ['独立同分布','每次的概率规则一样，而且互不影响。比如每次都把抽到的球放回去、摇匀再抽。'],
 ['互斥事件|互斥','两件事不能同时发生。比如只抛一次硬币，不可能既是正面又是反面。'],
 ['协方差矩阵','把多个量列成表。第 i 行第 i 列写第 i 个量的方差，其余格子写对应两个量的协方差。'],
 ['标准化','这里先减去平均数，再除以标准差。比如平均 10，标准差 2，读数 14 就变成 (14−10)÷2＝2。'],
 ['暂态','从这里出发，有可能以后一次都不回来。比如离开甲港后，船可能一直留在丙港。'],
 ['首达时间','第一次到达目标位置要花的时间。之后离开再回来，不会改变这个时间。'],
 ['贴现因子|折现因子','未来的金额乘上这个数，就得到今天的价值。比如因子是 0.9，未来 10 币今天值 9 币。'],
 ['无套利','在题目的交易规则下，不能零成本起步、保证不亏，还能有机会赚钱。'],
 ['几何布朗运动','价格按比例随机变化。比如同样涨 10%，10 币涨 1 币，50 币涨 5 币。模型里的价格路径连续。'],
 ['二进制','只用 0 和 1 记数。整数部分从右往左各位代表 1、2、4、8……比如 101 表示 4＋1＝5。'],
 ['Sobol','一种按顺序选点的方法。它尽量让各小块都分到点，减少点全挤在一起的情况。'],
 ['显式差分|显式欧拉','用当前已知的数直接算下一步。比如知道现在的位置和速度，就能估算下一秒的位置。'],
 ['后向欧拉法|后向欧拉','用下一刻的变化率来算这一步。下一刻的值还不知道，所以需要列方程求它。'],
 ['中心差分','用左右等距的两点来估算中心的变化。算斜率时，用两端的高度差除以两点的横向距离。'],
 ['支配收敛定理','这题里，所有读数都在 0 到 15 之间，又几乎必然趋近各自的终值。所以先求平均再取极限，和先取极限再求平均，结果一样。','6-10'],
 ['收敛','继续算下去，结果会越来越接近某个固定值。比如 1、1/2、1/4、1/8……趋近于 0。'],
 ['Rho','只让利率变一点，看期权价格会变多少。比如 Rho 为 10，利率上升 0.01，价格约涨 0.1 币。'],
 ['乘积法则','两个函数相乘，对一个求导时保留另一个，再把两项相加。比如 (xy)′＝x′y＋xy′。'],
 ['标准化价差','把价格差距换成波动的倍数。临近到期时，剩余波动越来越小，同样的价差就显得更大。','6-57'],
 ['对数收益率','先用期末价除以期初价，再取自然对数。比如价格从 1 涨到 2，对数收益率是 ln 2。'],
 ['阶乘','把这个整数一直乘到 1。比如 4!＝4×3×2×1＝24。规定 0!＝1。'],
 ['C(','从几个里选出几个，顺序不影响结果。比如 C(4,2) 表示从 4 只猫里选 2 只，共 6 种。'],
 ['N(|Φ(','标准正态分布中，括号里这个数左侧的面积。曲线左右对称，所以 N(0)＝Φ(0)＝0.5。'],
 ['φ(','标准正态曲线在这里的高度。要算一段区间的概率，看这段曲线下的面积。'],
 ['标准误','同样的实验做很多遍，估计值会变。标准误就是这些估计值的标准差，越小说明估计越稳定。'],
 ['混合偏导数|混合偏导','对不同的变量依次求导。比如先把 y 当常数，对 x 求导，再把 x 当常数，对 y 求导。'],
 ['二阶导数','看变化有多快，再看这个速度怎么变。比如位置对时间求一次导是速度，求两次就是加速度。'],
 ['转移矩阵','从哪儿出发就看哪一行，要去哪儿就看哪一列。交叉处是这一步的概率。'],
 ['伊藤公式|伊藤引理|伊藤','用来算随机变化。除了普通的变化，还要计入波动的平方。对标准布朗运动，(dB)² 按 dt 算。'],
 ['负二项分布','每次独立尝试，成功概率相同。这里关心的是要试几次，才能凑够指定的成功次数。'],
 ['二项分布','独立地试固定次数，每次成功的概率一样。二项分布描述总共会成功几次。'],
 ['无记忆性','假设等船时间有这个性质。已经等了 10 分钟，再等 5 分钟还没船来的概率，和刚到码头时一样。'],
 ['指数分布','常用来描述等到下一次事件要多久。比如按每小时 2 艘的泊松过程到港，平均再等半小时就有一艘船。'],
 ['泊松分布','描述一段时间里某件事会发生几次。比如平均每小时来 2 艘船，也可能一整小时都没船来。'],
 ['枢轴|基准值','排序时先挑一个数作比较。小的放一边，大的放另一边，再分别处理两边。'],
 ['内积|点积','两个向量中，位置相同的数先相乘，再把结果加起来。比如 (1,2) 和 (4,−2) 的点积是 4−4＝0。'],
 ['投影','把向量沿指定方向或平面的部分留下。像垂直照射时，箭头落在直线或平面上的影子。'],
 ['斜率','高度的变化除以横向距离。比如沿直线 y＝2x 向右走 1 格，就上升 2 格，斜率是 2。'],
 ['迭代','把上一次算出的结果当作下一次的输入，反复做同样的计算。'],
 ['切线','在曲线上的这一点，沿着曲线此刻的方向画出的直线。'],
 ['牛顿法','画出曲线在当前点的切线，把切线与横轴交点的横坐标当成下一次猜测。'],
 ['正交矩阵','每列长度都是 1，不同列互相垂直。用这种矩阵变换向量，长度和夹角都不会变。'],
 ['正交','这里是说两根圆柱的轴线互相垂直。','3-36'],
 ['正交','两个向量的对应分量相乘再相加，结果是 0。比如 (1,1) 和 (1,−1) 互相垂直。'],
 ['初值|初始值','开始时的数值。比如 y(0)＝3，表示在时刻 0，y 等于 3。'],
 ['链式法则','从外到里求导，再把各层的导数相乘。比如 (3x＋1)² 的导数是 2(3x＋1)×3。'],
 ['配方|配成完全平方','把二次式改写成一个平方再加减一个数。比如 x²＋2x＝(x＋1)²−1。'],
 ['相互独立|互相独立|彼此独立|独立事件|独立性','知道一件事的结果，不会改变另一件事发生的概率。比如第一次抛硬币是正面，第二次仍有一半机会是正面。'],
 ['独立增量','互不重叠的时段里，各段的变化量互不影响。比如知道前一分钟涨了多少，也猜不到下一分钟的涨跌。'],
 ['计价单位','用什么来标价。比如一股 B 值 5 币，一股 A 值 10 币。用 B 标价，一股 A 就值两股 B。'],
 ['测度','这里指计算平均值时，给每种结果分配概率的规则。换了计价单位，定价用的这组概率也可能改变。'],
 ['连续复利','随时把利息加入本金，接着算利息。按年利率 r 算，1 币经过 t 年会变成 exp(rt) 币。'],
 ['按位异或|异或|⊕','逐位比较二进制数。相同写 0，不同写 1。比如 101 ⊕ 110＝011。'],
 ['对数时间|log₂','log₂ n 就是问 2 的几次方等于 n。比如 2³＝8，所以 log₂ 8＝3。'],
 ['归并排序','先把一排数拆成小组。合并两个有序小组时，反复比较各组排头，先取更小的数。'],
 ['插入排序','像整理手里的牌。每拿到一张新牌，就把它插到已经排好顺序的牌中。'],
 ['远期合约|期货合约|远期与期货','两种合约都先约好未来的交易条件。这里的远期到期结算，期货每天结算盈亏。'],
 ['行权款','按事先约好的价格交易时，买方要付的钱。'],
 ['平价关系|看涨看跌平价','同一股票、行权价和到期日的欧式期权，买看涨、卖看跌，到期相当于按约定价买股。'],
 ['不变量','怎么按规则操作，这个量都不变。'],
 ['抽屉原理','把 5 个球放进 4 个盒子，至少有一个盒子里会有两个或更多球。'],
 ['取模|同余','取模就是求余数。两个数除以同一个正整数，余数相同，就叫同余。'],
 ['逆向归纳','从最后一步开始想。知道下一位会怎么选，再决定这一步怎么做。'],
 ['强归纳','要证明第 n 步成立，可以用前面每一步已经证明的结论。'],
 ['递推','用前面算出的结果求下一项。比如每项都等于前两项之和。'],
 ['特征值','矩阵把某个非零向量变成原来的 k 倍，这个 k 就是它对应的特征值。'],
 ['半正定|正定','拿任意非零向量 x 去算 xᵀAx。结果总是正数叫正定，允许为零但从不为负叫半正定。'],
 ['行列式','绝对值表示面积或体积变成几倍。负数表示方向翻转，零表示面积或体积被压成了零。'],
 ['转置|ᵀ','把矩阵的行和列互换。右上角的 ᵀ 就表示这个操作。'],
 ['最小二乘','每个预测值都减去实际值，把这些差平方后相加。选让总和最小的参数。'],
 ['泰勒','在某点附近，用函数在这点的值和各阶导数写出一个多项式，近似原函数。'],
 ['单根','函数在这里等于 0，但一阶导数不等于 0。'],
 ['导数|求导','导数描述一个量此刻变化得有多快。比如路程对时间的导数就是速度。'],
 ['偏导数|偏导','只让一个变量变化，其他变量保持不变，再看结果的变化率。'],
 ['积分','把许多很小的贡献累加起来。比如把每小段的质量加起来，就能求出总质量。'],
 ['换元','用一个新变量替换复杂的式子。算定积分时，上下限也要换成新变量的值。'],
 ['自然对数|ln','ln(x) 问的是 e 的几次方等于 x。比如 ln(e²)＝2。'],
 ['exp','exp(x) 就是 e 的 x 次方。比如 exp(0)＝1。'],
 ['极限','让输入越来越接近某个值，看结果会靠近哪个数。'],
 ['密度','帆上每单位面积有多重。比如 y＝1.5 附近，面积为 0.01 的一小片帆约重 0.015。','3-11'],
 ['密度','沙带上每单位长度有多少克沙。比如每米 2 克，半米就有 1 克。','3-34'],
 ['密度|概率密度|联合概率密度','这里有两个量。把它们画在平面上，小块区域内的概率约等于当地的密度乘以面积。','3-77'],
 ['密度|联合密度','这里把两只瓶子的位置画在平面上。小块区域内的概率约等于当地的密度乘以面积。','4-95'],
 ['线密度','单位长度有多重。比如某处是 2 吨/米，那里 0.01 米长的一小段约重 0.02 吨。'],
 ['鱼群密度','鱼群有多密集。这里用 y 表示密度，y 越大，鱼就越密。'],
 ['BS 模型|BSM|Black–Scholes|布莱克–斯科尔斯|BS 公式|BS','一种估算期权价格的模型。基础版本假设股价连续变化，波动率和无风险利率保持不变。'],
 ['平值','这里指股价刚好等于行权价。'],
 ['上触','价格从下方第一次碰到约定的价位。'],
 ['到期支付','合约到期时能拿到多少钱，还没扣掉买合约的成本。'],
 ['隐含波动率','已知市场给出的期权价格，倒推模型里的波动率该填多少。'],
 ['一阶矩','就是平均值。把每个可能的结果乘以它出现的概率，再加起来。'],
 ['三阶矩','每个数先求三次方，再按出现的概率求平均。比如 −2 和 2 各占一半，三次方平均是 0。'],
 ['四阶矩','先算每个数的四次方，再按出现的概率求平均。比如 1 和 2 各占一半，就是 (1＋16)÷2＝8.5。'],
 ['二阶矩','把数平方，再按出现的概率求平均。比如 1 和 2 各占一半，就是 (1＋4)÷2＝2.5。'],
 ['期望','把每种结果乘以它的概率，再相加。比如一半机会得 6 币，一半得 0，期望是 3 币。'],
 ['均值','平均数。有多种可能时，每种结果要按它出现的概率来算。'],
 ['方差','看数据有多分散。每个数先减去平均数，再把差平方，最后取平均。比如 1 和 5 各占一半，平均是 3，方差是 (4＋4)÷2＝4。'],
 ['标准差','把方差开平方，单位就和原来的数一样了。比如方差是 9 平方米，标准差就是 3 米。'],
 ['协方差','看两个量怎样一起变。各自减去平均数，把两个差相乘再求平均。结果为正，倾向于同涨同跌。为负，倾向于一涨一跌。'],
 ['相关系数','把协方差除以两个标准差的乘积。越接近 1 或 −1，两个量之间的直线关系越强。'],
 ['条件概率','先把范围缩小到已知条件成立的情况，再看其中有多少符合要求。'],
 ['分布函数','F(x) 表示结果小于或等于 x 的概率。'],
 ['概率密度|密度','密度是曲线的高度。一段区间内的概率，要看这段曲线下的面积。'],
 ['标准正态|正态分布','正态分布的曲线左右对称，形状像钟。标准正态分布的平均数是 0，标准差是 1。'],
 ['均匀分布','离散时，每个可能的结果机会相同。连续时，范围内等长的区间机会相同。'],
 ['无放回|不放回','抽出来的东西放到一旁，不放回去。下次能抽到的东西就少了。'],
 ['泊松过程','这里指事件以固定平均速率随机发生。不重叠时段内发生的次数相互独立。'],
 ['Gamma 分布|Gamma','这里用它描述等船要花多久。第一个数是要等几艘船，第二个数是每小时平均来几艘。','4-83'],
 ['随机游走','每一步随机决定往哪儿走。当前位置等于起点加上每步走的距离，反方向记负数。'],
 ['吸收态|吸收状态','一旦进入，就再也不会离开。'],
 ['常返','从这里出发，将来至少会再回来一次的概率是 1。'],
 ['马尔可夫','知道现在的状态，就能算出下一步各种结果的概率。再看过去的经历也不会改变它们。'],
 ['鞅','知道目前的情况后，下一步可能涨也可能跌，但平均值仍等于现在的值。'],
 ['停时','每一步只看已经发生的事，就能判断该不该停，不用预知未来。'],
 ['布朗运动|布朗','标准布朗运动从 0 出发，连续起伏。互不重叠的时段里，变化量彼此独立。经过 t 时间，变化量服从均值为 0、方差为 t 的正态分布。'],
 ['漂移','平均每单位时间往哪个方向走、走多少。比如 dX＝2dt＋dB，漂移就是 2。'],
 ['行权价|执行价','合约提前约好的买卖价格。到期时，市场价可能比它高，也可能比它低。'],
 ['行权','使用合约给你的权利，按约定条件买入、卖出或领取款项。'],
 ['看涨期权|看跌期权|看涨券|看跌券|看涨|看跌','看涨期权让买方有权按约定价买，看跌期权让买方有权按约定价卖。买方也可以放弃。'],
 ['美式|欧式','欧式期权只能在到期时行权。美式期权在到期前也能行权。'],
 ['现值|贴现|折现','未来的钱今天值多少。比如按年利率 5% 算，一年后的 105 币现在值 100 币。'],
 ['头寸|做空|做多','头寸指持有多少以及方向。做多通常希望价格涨，做空通常希望价格跌。'],
 ['卖空','先借来卖掉，以后再买回来归还。价格越低，买回来花的钱越少。'],
 ['现货','现在就能买卖、交付的东西。比如实战台里的鱼箱。'],
 ['对冲','让两笔交易的盈亏相互抵消，减少某种风险。'],
 ['Γ','和 Gamma 是同一个量。股价变化时，它告诉你 Delta 变得有多快。','options'],
 ['希腊字母','这里用它们表示期权价格对不同因素有多敏感。比如股价的影响看 Delta。'],
 ['Delta','股价小幅变动时，期权价格大约变多少。比如其他条件不变，Delta 为 0.5，股价涨 0.1 币，期权约涨 0.05 币。'],
 ['Gamma','股价变动时，Delta 变得有多快。它是期权价格对股价的二阶导数。','options'],
 ['Theta','只让时间往前走，看期权价格变得有多快。负数表示它在贬值。'],
 ['Vega','其他条件不变，波动率变化一点，期权价格会变多少。计算时先核对波动率的单位。'],
 ['波动率','衡量收益率波动的大小，通常用收益率的标准差表示。年化就是换算到一年的尺度。'],
 ['风险中性测度|风险中性','定价时假设把分红也投回去，资产的平均增长率等于无风险利率。这样算出的概率只用来定价。'],
 ['基点','1 个基点是 0.01 个百分点，也就是 0.0001。'],
 ['凸性','这里看债券价格随收益率变化时，曲线弯得有多明显。按久期算出变化后，用凸性再修正一点。','6-32'],
 ['高斯核|高斯卷积','用钟形曲线决定各点的权重。距离越近，权重越大。再按这些权重求平均。'],
 ['修正久期|久期','收益率变动时，债券价格大约变多少。比如修正久期为 2 年，收益率升 0.1 个百分点，价格约跌 0.2%。'],
 ['VaR|在险价值','把损失从小到大排。95% 的 VaR 是能覆盖至少 95% 情况的最小损失上限。'],
 ['预期短缺|ES','看最坏的一部分情况平均亏多少。比如 95% 的 ES 就看最差的 5%。'],
 ['前缀和','从第一个数一直加到当前位置的总和。'],
 ['Θ(','看运算量随数据量怎么增长。Θ(n) 表示按数据量增长，Θ(n²) 表示按它的平方增长。'],
 ['渐近|复杂度','数据量变大时，运算量增长多快。O 给上界，Ω 给下界，Θ 表示同一数量级。'],
 ['蒙特卡洛','让计算机反复做随机试验，用这些结果估计答案。'],
 ['霍纳法','从最高次的系数开始，每次把已有结果乘 x，再加上下一个系数。'],
 ['二分查找|二分法','每次看中间位置，排除不可能的那一半，再去剩下的一半里找。'],
 ['二阶差分','把相邻两段的变化量相减。比如 2、5、9 先增加 3，再增加 4，二阶差分就是 4−3＝1。'],
 ['差分','相邻两项相减，就能看出增加或减少了多少。除以步长，就能用来近似变化率。']
];
// Prefer the whole concept, e.g. 协方差 should not also trigger 方差.
const lookup=new Map();
words.forEach(([keys],i)=>{
 for(const term of keys.split('|')){
  if(!lookup.has(term))lookup.set(term,[]);
  lookup.get(term).push(i);
 }
});
const matcher=new RegExp('\\d+!|n!|'+[...lookup.keys()].sort((a,b)=>b.length-a.length)
 .map(t=>t.replace(/[.*+?^$\x7B\x7D()|[\]\\]/g,'\\$&')).join('|'),'g');
function explainTerm(i,term){
 const distribution=term.match(/^N\(([^,，()]+)[,，]([^,，()]+)\)$/);
 if(distribution)return '这里的 N 表示正态分布。第一个数是均值 '+distribution[1]+'，第二个是方差 '+distribution[2]+'。';
 const choose=term.match(/^C\(([^,()]+),([^,()]+)\)$/);
 if(choose)return '从 '+choose[1]+' 个里选 '+choose[2]+' 个，算有多少种选法。只看选中了谁，不管先后顺序。';
 if(term.startsWith('C('))return '这里用 C 表示看涨期权的价格。括号里填的是用来定价的波动率。';
 const time=term.match(/^Θ\((.+)\)$/)?.[1];
 if(time){
  const growth={'1':'数据再多，耗时也有固定的上下限。比如直接读取数组里第一个数。','n':'数据量翻倍，运算量大致也翻倍。比如把所有数加一遍。','n²':'数据量翻倍，运算量大致变成 4 倍。比如每个数都要和所有数各比较一次。','log n':'数据量每翻一倍，只多做固定数量的步骤。比如每次排除一半的二分查找。','n log n':'大致做 log n 层，每层处理 n 个数。比如归并排序。','n²(log n)²':'先算 n 乘以 log n，再把整体平方。这里用它表示运算量随 n 增长的速度。'};
  if(growth[time])return growth[time];
 }
 return words[i][1];
}
function meanings(text,key){
 const matches=[],used=new Set();
 for(const m of text.matchAll(matcher)){
  let term=m[0];
  const at=m.index,alias=term.endsWith('!')?'阶乘':term;
  if(term.endsWith('(')){
   // Mark a short expression as a whole, leaving complex formulas intact.
   const full=text.slice(at).match(/^[CNΘΦφ]\((?:[^()。！？]|\([^()。！？]*\)){1,24}\)/u);
   if(!full)continue;
   term=full[0];
  }
  if(term==='差分'&&text.startsWith('差分别',at))continue;
  if(term==='停时'&&/[风不暂]/.test(text[at-1]||''))continue;
  if(term.startsWith('C(')&&!term.includes(',')&&key!=='6-21'&&key!=='6-62')continue;
  if(term==='n!'&&/[a-zA-Z]/.test(text[at-1]||''))continue;
  if(['BS','LU','QR','ES'].includes(term)&&(/[a-zA-Z]/.test(text[at-1]||'')||/[a-zA-Z]/.test(text[at+term.length]||'')))continue;
  if(term.endsWith('阶矩')&&text[at+term.length]==='阵')continue;
  if(term==='密度'&&(key==='3-6'||key==='3-44'))continue;
  if(term==='ln'&&/[A-Za-z]/.test(text[at-1]||''))continue;
  if(term==='期望'&&text[at-1]==='希')continue;
  if(matches.length&&at<matches.at(-1).at+matches.at(-1).term.length)continue;
  const i=lookup.get(alias).find(j=>{
   const only=words[j][2];
   return !only||only===key||only==='options'&&key!=='4-83';
  });
  if(i==null||used.has(i))continue;
  matches.push({term,at,i,meaning:explainTerm(i,term)});
  used.add(i);
 }
 return matches;
}
function sidebar(q){
 const entries=meanings(q.topic+' '+q.q,q.key);
 if(!entries.length)return '';
 return '<details class="terms"><summary>术语</summary>'+
  entries.map(({term,i,meaning})=>{
   const keys=words[i][0];
   const label=keys==='看涨期权|看跌期权|看涨券|看跌券|看涨|看跌'?'看涨和看跌':keys==='美式|欧式'?'美式和欧式':term;
   return '<p><em>'+esc(label)+'</em>　'+esc(meaning)+'</p>';
  }).join('')+'</details>';
}
function textFor(key){
 return window.CatPlain?.[key]||window.CatPlainExtra?.[key]||'';
}
// Don't break a short calculation at an operator, especially before the result.
// Keep short vectors and parenthesized expressions with the rest of the equation.
const atom=String.raw`[−+-]?(?:[\dA-Za-zΑ-Ωα-ω₀-₉]*\([−+\dA-Za-zΑ-Ωα-ω₀-₉²³.,＋×/ -]{1,18}\)[ᵀ²³]?|[\dA-Za-zΑ-Ωα-ω₀-₉ᵀ′″.%²³⁴⁵⁶]+)`;
const calculation=new RegExp(atom+'(?: *[÷/×⊕＝=≈＋+−–-] *'+atom+')+','gu');
function piece(text){
 return esc(text).replace(calculation,
  t=>'<span class="cpCalc">'+t+'</span>');
}
const priority=new Set(['Delta','Gamma','Theta','Vega','ES','VaR','鞅','导数','偏导数','求导','协方差','标准差','方差','协方差矩阵','平方差','平方差公式','贴现','贴现因子','漂移','二阶导数','标准误']);
// Speech bubbles, single diagram notes and hints use the same compact, tappable terms.
function phrase(text,key){
 return '<span class="cpHint">'+inline(text,key)+'</span>';
}
function hint(q){
 const first=window.CatFirstHints?.[q.key]||window.CatFirstExtra?.[q.key];
 const step=text=>phrase(text,q.key);
 if(!first)return step(q.hint);
 const mode=window.CatFirstHints?.[q.key]&&window.CatHintSteps?(window.CatHintSteps[q.key]||'first'):'both';
 const start='<span class="cpStart">'+step(mode==='original'?q.hint:first)+'</span>';
 if(mode!=='both')return start;
 return start+
  '<button type="button" class="cpNext" aria-expanded="false">再看一步</button>'+
  '<span hidden class="cpOriginal">'+step(q.hint)+'</span>';
}
function toggleHint(button){
 const original=button.nextElementSibling;
 if(!original?.classList.contains('cpOriginal'))return;
 const show=original.hidden;
 // A closed step should not leave its definition on screen or reopen with stale help.
 const previous=show?button.previousElementSibling:original;
 const active=previous?.querySelector('[data-cp-term][aria-expanded=true]');
 if(active)toggle(active);
 original.hidden=!show;
 button.setAttribute('aria-expanded',String(show));
 button.textContent=show?'收起第二步':'再看一步';
}
// Closing a hint should let the learner start from the small question again.
function resetHint(root){
 const next=root.querySelector('.cpNext[aria-expanded=true]');
 if(next)toggleHint(next);
 for(const b of root.querySelectorAll('[data-cp-term][aria-expanded=true]'))toggle(b);
}
if(typeof document!=='undefined')document.addEventListener('toggle',e=>{
 if(e.target.matches?.('details[data-cp-proof]')){
  if(e.target.open)prepareProof(e.target);
  else{
   for(const b of e.target.querySelectorAll('.cpProofStep [data-cp-term]'))b.setAttribute('aria-expanded','false');
   e.target.querySelectorAll('.cpProofStep .cpNote').forEach(n=>n.remove());
  }
 }
 if(e.target.matches?.('details[data-hint-box],details[data-lab-hint],details.lnTip')&&!e.target.open)resetHint(e.target);
},true);
// Keep paragraphs and the linked slow-motion quote intact. Short proofs with
// no paragraph breaks can use sentence boundaries instead. Never split 3.14 or n!.
function proofParts(text,link='',single=true){
 const parts=[],at=link?text.indexOf(link):-1;
 const lines=text.match(/[^\n]*\n|[^\n]+$/g)||[];
 let from=0;
 for(const line of lines){
  let start=0;
  if(line.trim().length>105||(single&&lines.length===1)){
   let quoted=false;
   for(let i=0;i<line.length;i++){
    if(line[i]==='“')quoted=true;
    if(line[i]==='”')quoted=false;
    if(quoted||!/[。！]/.test(line[i])||!line.slice(i+1).trim())continue;
    if(at>=0&&from+i>=at&&from+i+1<at+link.length)continue;
    if(line.length>105&&(i-start<35||line.length-i<15))continue;
    parts.push(line.slice(start,i+1));start=i+1;
   }
  }
  parts.push(line.slice(start));from+=line.length;
 }
 return parts;
}
function termButton({i,term}){
 return '<button type="button" data-cp-term="'+i+'" aria-expanded="false" aria-label="'+esc(term)+'是什么意思？">'+esc(term)+'</button>';
}
function prepareProof(box){
 if(!box.open||box.classList.contains('cpReady'))return;
 const key=box.dataset.cpProof;
 const rows=box.querySelectorAll(':scope > p,:scope > [data-z-source],:scope.zkText > div > p:last-child');
 const used=new Set(),steps=[];
 for(const row of rows){
  // Move the original linked element, including its keyboard and click handlers.
  const anchor=row.querySelector('[data-z-quote],mark'),link=anchor?.textContent||'';
  // A fast Tab can reach the link before the browser dispatches toggle.
  const restoreFocus=anchor===document.activeElement;
  const parts=proofParts(row.textContent,link,rows.length===1);
  const nodes=parts.map(part=>{
   const pos=link?part.indexOf(link):-1;
   const before=pos<0?part:part.slice(0,pos),after=pos<0?'':part.slice(pos+link.length);
   // One definition per step, at most three in the proof. Avoid nested controls.
   const term=used.size<3&&[...meanings(before,key),...meanings(after,key).map(t=>({...t,after:true}))]
    .filter(t=>!used.has(t.i)&&t.term!=='ᵀ')
    .sort((a,b)=>Number(important(b.term))-Number(important(a.term)))[0];
   if(term)used.add(term.i);
   function render(text,isAfter){
    const content=!term||!!term.after!==isAfter?piece(text):
     piece(text.slice(0,term.at))+termButton(term)+piece(text.slice(term.at+term.term.length));
    // Carry closing punctuation with the calculation on narrow screens.
    return content.replace(/<\/span>([。！？、，])/g,'$1</span>');
   }
   const step=document.createElement('span');
   step.className='cpProofStep';
   step.dataset.step=steps.length+1;
   step.innerHTML='<span class="cpHint"><span class="cpLine">'+render(before,false)+
     (pos<0?'':'<span data-link-slot></span>'+render(after,true))+'</span></span>';
   if(pos>=0)step.querySelector('[data-link-slot]').replaceWith(anchor);
   steps.push(step);
   return step;
  });
  row.replaceChildren(...nodes);
  row.classList.add('cpProofBody');
  if(restoreFocus&&anchor?.isConnected)anchor.focus({preventScroll:true});
 }
 if(steps.length){
  steps.at(-1).classList.add('cpLast');
  box.classList.add('cpReady');
 }
}
function important(term){return priority.has(term)||/^[CNΘΦφ]\(/.test(term)}
function inline(text,key,shown){
 const used=new Set();
 // Keep the two most useful terms clickable even if they come after basic terms.
 const marked=new Set(meanings(text,key).filter(m=>m.term!=='ᵀ'&&!shown?.has(m.i))
  .sort((a,b)=>Number(important(b.term))-Number(important(a.term)))
  .slice(0,2).map(m=>m.i));
 const clauses=text.match(/[^。！？]+[。！？]*|[。！？]+/g)||[];
 return clauses.map(line=>{
  let start=0,s='';
  for(const {term,i,at} of meanings(line,key)){
   if(used.size===2)break;
   if(used.has(i)||!marked.has(i))continue;
   used.add(i);
   shown?.add(i);
   s+=piece(line.slice(start,at))+termButton({term,i});
   start=at+term.length;
  }
  // Keep a result together with its unit and punctuation. Longer equations
  // can still wrap inside the group when the screen is narrow.
  const content=(s+piece(line.slice(start))).replace(
   /<span class="cpCalc">[^<]+<\/span>(?: *(?:币|箱|分钟|元|次|张|个|步|条|格|秒|人|种|套|倍|天|艘|份|股|分|米|枚|小时|千米|克|平方米|立方米|根|点|局|只|颗|盏|面|竿|组|款|拍|段|个百分点))?[。！？、，]/g,
   '<span class="cpEnd">$&</span>');
  return '<span class="cpLine">'+content+'</span>';
 }).join('');
}
function sample(text,key){
 return '<p class="cpBrief cpSpeech">'+inline(text,key)+'</p>';
}
function feedback(text,key){
 return '<p class="cpBrief cpClue">'+inline(text,key)+'</p>';
}
function brief(key,cls=''){
 const text=textFor(key);
 return text?'<div class="cpBrief '+cls+'">'+inline(text,key)+'</div>':'';
}
function review(key,proof,cls=''){
 const simple=brief(key);
 const body='<p class="'+cls+'">'+esc(proof)+'</p>';
 return simple?simple+'<details class="cpMore" data-cp-proof="'+esc(key)+'"><summary>看完整推导</summary>'+body+'</details>':body;
}
function toggle(b){
 const box=b.closest('.cpBrief,.cpHint');
 if(!box)return;
 const open=b.getAttribute('aria-expanded')==='false';
 for(const btn of box.querySelectorAll('[data-cp-term]'))btn.setAttribute('aria-expanded',String(btn===b&&open));
 let note=box.nextElementSibling;
 if(!note?.classList.contains('cpNote')){
  note=document.createElement('span');note.className='cpNote';
  note.setAttribute('role','status');
  box.after(note);
 }
 note.hidden=!open;
 note.textContent=open?b.textContent+'　'+explainTerm(+b.dataset.cpTerm,b.textContent):'';
 if(open){
  const d=box.closest('dialog');
  const bottom=d?d.getBoundingClientRect().bottom:window.innerHeight;
  if(note.getBoundingClientRect().bottom>bottom-8)note.scrollIntoView({block:'nearest'});
 }
}
if(typeof document!=='undefined')document.addEventListener('click',e=>{
 const next=e.target.closest?.('button.cpNext');
 if(next){
  e.stopPropagation();toggleHint(next);
  const hint=next.closest('.quiz [data-hint-box]');
  if(hint&&next.getAttribute('aria-expanded')==='true'){
   // The second clue replaces its reveal button. The main summary closes both.
   const second=next.nextElementSibling;
   second.tabIndex=-1;
   second.focus({preventScroll:true});
   hint.scrollIntoView({block:'nearest'});
  }
  return;
 }
 const b=e.target.closest?.('[data-cp-term]');
 if(!b)return;
 e.stopPropagation();toggle(b);
},true);
const api={meanings,sidebar,brief,review,inline,hint,feedback,phrase,sample,resetHint,proofParts};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else window.CatPlainView=api;
})();
