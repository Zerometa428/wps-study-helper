/* ============================================================
 * WPS 学习助手 —— 函数库
 * 按板块分类,每个函数含:语法、说明、参数、案例(代码)
 * ============================================================ */

const FUNC_CATS = [
  { id: 'sum', name: '求和与统计', icon: '∑' },
  { id: 'logic', name: '逻辑判断', icon: '⚖️' },
  { id: 'text', name: '文本处理', icon: '🔤' },
  { id: 'date', name: '日期与时间', icon: '📅' },
  { id: 'lookup', name: '查找与引用', icon: '🔎' },
  { id: 'math', name: '数学与三角', icon: '🧮' },
  { id: 'other', name: '其它常用', icon: '🧰' }
];

const FUNCTIONS = [
  /* ============ 求和与统计 ============ */
  { cat: 'sum', name: 'SUM', zh: '求和', syntax: 'SUM(数值1, [数值2], ...)', desc: '计算一组数值的总和,是最常用的函数。', args: '数值1:必需,要相加的第一个数或区域;数值2...:可选。', example: '=SUM(A1:A10)', code: '// 求 A1:A10 的和\n=SUM(A1:A10)\n\n// 求 A 列 1~10 行 与 C 列 1~5 行的总和\n=SUM(A1:A10, C1:C5)', note: '冒号表示区域,逗号分隔多个参数。' },
  { cat: 'sum', name: 'SUMIF', zh: '条件求和', syntax: 'SUMIF(条件区域, 条件, [求和区域])', desc: '按条件对区域求和,如统计某个部门的工资总和。', args: '条件区域:要判断的区域;条件:如 ">60" 或 "北京";求和区域:可选,缺省时对条件区域求和。', example: '=SUMIF(B2:B10,">60",C2:C10)', code: '// 求 B 列大于 60 对应的 C 列之和\n=SUMIF(B2:B10, ">60", C2:C10)\n\n// 求 A 列为"销售部"的工资合计\n=SUMIF(A2:A20, "销售部", D2:D20)', note: '文本条件要加引号,数字条件直接写。' },
  { cat: 'sum', name: 'SUMIFS', zh: '多条件求和', syntax: 'SUMIFS(求和区域, 条件区域1, 条件1, [条件区域2, 条件2], ...)', desc: '按多个条件求和,比 SUMIF 更强大。', args: '求和区域:要相加的区域;条件区域和条件成对出现。', example: '=SUMIFS(C2:C20, A2:A20, "销售部", B2:B20, ">100")', code: '// 销售部且业绩大于100的总和\n=SUMIFS(C2:C20, A2:A20, "销售部", B2:B20, ">100")', note: 'SUMIFS 的参数顺序与 SUMIF 不同,注意区分。' },
  { cat: 'sum', name: 'SUBTOTAL', zh: '筛选后汇总', syntax: 'SUBTOTAL(函数编号, 区域)', desc: '对区域做汇总,并自动忽略被筛选隐藏的行。', args: '函数编号:1 平均值、2 计数、3 非空计数、4 最大值、5 最小值、9 求和;编号用 101~109 时连手动隐藏的行一起忽略。', example: '=SUBTOTAL(9, C2:C100)', code: '// 筛选后只统计当前显示的行\n=SUBTOTAL(9, C2:C100)   // 求和\n=SUBTOTAL(2, C2:C100)   // 计数', note: '与 SUM 不同,SUM 会把被筛选隐藏的行也加进去。' },
  { cat: 'sum', name: 'SUMPRODUCT', zh: '乘积求和', syntax: 'SUMPRODUCT(数组1, [数组2], ...)', desc: '对应元素相乘再求和,常用于加权计算。', args: '数组1、数组2...:要相乘的区域,必须同大小。', example: '=SUMPRODUCT(B2:B10, C2:C10)', code: '// 求 单价×数量 的总金额\n=SUMPRODUCT(B2:B10, C2:C10)\n\n// 条件计数(统计 A 列为"北京"的个数)\n=SUMPRODUCT((A2:A100="北京")*1)', note: '条件相乘再求和,是统计神器。' },
  { cat: 'sum', name: 'AVERAGE', zh: '平均值', syntax: 'AVERAGE(数值1, [数值2], ...)', desc: '计算数值的平均值,算平均分、均价常用。', args: '数值1:必需;数值2...:可选,可以是数字或区域。', example: '=AVERAGE(B2:B11)', code: '// 求 B2:B11 的平均分\n=AVERAGE(B2:B11)\n\n// 求三个数的平均值\n=AVERAGE(80, 90, 100)', note: '忽略文本和空单元格。' },
  { cat: 'sum', name: 'AVERAGEIF', zh: '条件平均值', syntax: 'AVERAGEIF(条件区域, 条件, [平均区域])', desc: '按条件计算平均值。', args: '条件区域:判断区域;条件:判断标准;平均区域:可选。', example: '=AVERAGEIF(A2:A20, "男", B2:B20)', code: '// 男同学的平均成绩\n=AVERAGEIF(A2:A20, "男", B2:B20)', note: '' },
  { cat: 'sum', name: 'MAX', zh: '最大值', syntax: 'MAX(数值1, [数值2], ...)', desc: '返回一组数值中的最大值。', args: '数值1:必需;数值2...:可选。', example: '=MAX(B2:B31)', code: '// 最高分\n=MAX(B2:B31)\n\n// 两个区域的最大值\n=MAX(A1:A10, C1:C10)', note: '' },
  { cat: 'sum', name: 'MIN', zh: '最小值', syntax: 'MIN(数值1, [数值2], ...)', desc: '返回一组数值中的最小值。', args: '数值1:必需;数值2...:可选。', example: '=MIN(B2:B31)', code: '// 最低分\n=MIN(B2:B31)', note: '' },
  { cat: 'sum', name: 'COUNT', zh: '数字个数', syntax: 'COUNT(数值1, [数值2], ...)', desc: '统计区域中有多少个数字单元格。', args: '数值1:必需;数值2...:可选。', example: '=COUNT(A1:A20)', code: '// 统计 A1:A20 中数字的个数\n=COUNT(A1:A20)', note: '只数数字,文本不计。' },
  { cat: 'sum', name: 'COUNTA', zh: '非空个数', syntax: 'COUNTA(数值1, [数值2], ...)', desc: '统计区域中非空单元格个数,文本也算。', args: '数值1:必需;数值2...:可选。', example: '=COUNTA(A1:A20)', code: '// 统计有内容的单元格个数\n=COUNTA(A1:A20)', note: '' },
  { cat: 'sum', name: 'COUNTIF', zh: '条件计数', syntax: 'COUNTIF(条件区域, 条件)', desc: '统计满足条件的单元格个数。', args: '条件区域:要判断的区域;条件:判断标准。', example: '=COUNTIF(B2:B31, ">=60")', code: '// 及格人数\n=COUNTIF(B2:B31, ">=60")\n\n// A 列中"北京"出现几次\n=COUNTIF(A2:A100, "北京")', note: '' },
  { cat: 'sum', name: 'COUNTIFS', zh: '多条件计数', syntax: 'COUNTIFS(条件区域1, 条件1, [条件区域2, 条件2], ...)', desc: '统计同时满足多个条件的个数。', args: '条件区域和条件成对出现。', example: '=COUNTIFS(A2:A20, "销售部", B2:B20, ">100")', code: '// 销售部且业绩>100的人数\n=COUNTIFS(A2:A20, "销售部", B2:B20, ">100")', note: '' },
  { cat: 'sum', name: 'RANK', zh: '排名', syntax: 'RANK(数值, 数值区域, [排序方式])', desc: '返回某个数字在一组数字中的排名。', args: '数值:要排名的数;数值区域:排名的范围;排序方式:0 或省略为降序,非 0 为升序。', example: '=RANK(B2, $B$2:$B$31, 0)', code: '// 成绩排名(降序,第1名最高分)\n=RANK(B2, $B$2:$B$31, 0)\n\n// 成绩排名(升序,第1名最低分)\n=RANK(B2, $B$2:$B$31, 1)', note: '排名区域记得用 $ 绝对引用,否则下拉会错位。' },
  { cat: 'sum', name: 'LARGE', zh: '第K大值', syntax: 'LARGE(数值区域, K)', desc: '返回区域中第 K 大的值,如第二名成绩。', args: '数值区域:数据范围;K:第几大。', example: '=LARGE(B2:B31, 2)', code: '// 第二名成绩\n=LARGE(B2:B31, 2)', note: '' },
  { cat: 'sum', name: 'SMALL', zh: '第K小值', syntax: 'SMALL(数值区域, K)', desc: '返回区域中第 K 小的值。', args: '数值区域:数据范围;K:第几小。', example: '=SMALL(B2:B31, 2)', code: '// 倒数第二名成绩\n=SMALL(B2:B31, 2)', note: '' },
  { cat: 'sum', name: 'MEDIAN', zh: '中位数', syntax: 'MEDIAN(数值1, [数值2], ...)', desc: '返回一组数值的中位数,不受极端值影响。', args: '数值1:必需;数值2...:可选。', example: '=MEDIAN(B2:B31)', code: '// 成绩中位数\n=MEDIAN(B2:B31)', note: '' },

  /* ============ 逻辑判断 ============ */
  { cat: 'logic', name: 'IF', zh: '条件判断', syntax: 'IF(条件, 成立时返回值, [不成立时返回值])', desc: '根据条件返回不同结果,是最常用的逻辑函数。', args: '条件:判断表达式;成立时返回值;不成立时返回值(可选,缺省返回 FALSE)。', example: '=IF(B2>=60, "及格", "不及格")', code: '// 成绩判断\n=IF(B2>=60, "及格", "不及格")\n\n// 嵌套:优良中差\n=IF(B2>=90,"优",IF(B2>=80,"良",IF(B2>=60,"中","差")))', note: '嵌套最多 64 层,超过建议用 IFS。' },
  { cat: 'logic', name: 'IFS', zh: '多条件判断', syntax: 'IFS(条件1, 结果1, [条件2, 结果2], ...)', desc: '依次判断多个条件,返回第一个成立的结果。', args: '条件和结果成对出现。', example: '=IFS(B2>=90,"优",B2>=80,"良",B2>=60,"中",TRUE,"差")', code: '// 多档位判断,比 IF 嵌套更清晰\n=IFS(B2>=90,"优", B2>=80,"良", B2>=60,"中", TRUE,"差")', note: '最后一个条件用 TRUE 兜底,类似"否则"。' },
  { cat: 'logic', name: 'SWITCH', zh: '多值匹配', syntax: 'SWITCH(表达式, 值1, 结果1, [值2, 结果2], ..., [默认值])', desc: '把表达式与一组值逐一比对,返回第一个相等值对应的结果。', args: '表达式;值和结果成对出现;最后一个参数可选,作为都不匹配时的默认值。', example: '=SWITCH(A2, 1, "一", 2, "二", "其他")', code: '// 数字转中文\n=SWITCH(A2, 1, "一", 2, "二", 3, "三", "其他")', note: '比层层嵌套 IF 更直观。' },
  { cat: 'logic', name: 'AND', zh: '并且', syntax: 'AND(条件1, [条件2], ...)', desc: '所有条件都成立时返回 TRUE,否则 FALSE。', args: '条件1...:要判断的条件。', example: '=IF(AND(B2>=60, C2>=60), "双科及格", "有不及格")', code: '// 语文数学都及格才显示"通过"\n=IF(AND(B2>=60, C2>=60), "通过", "不通过")', note: '' },
  { cat: 'logic', name: 'OR', zh: '或者', syntax: 'OR(条件1, [条件2], ...)', desc: '任一条件成立就返回 TRUE。', args: '条件1...:要判断的条件。', example: '=IF(OR(B2="", C2=""), "信息不全", "OK")', code: '// 任一科空缺就提示\n=IF(OR(B2="", C2=""), "信息不全", "OK")', note: '' },
  { cat: 'logic', name: 'NOT', zh: '取反', syntax: 'NOT(条件)', desc: '条件为 TRUE 返回 FALSE,反之返回 TRUE。', args: '条件:要取反的逻辑值。', example: '=IF(NOT(B2=""), "有成绩", "空")', code: '// 非空判断\n=IF(NOT(B2=""), "有成绩", "空")', note: '' },
  { cat: 'logic', name: 'IFERROR', zh: '容错处理', syntax: 'IFERROR(公式, 出错时返回)', desc: '公式出错时返回指定内容,而不是错误提示。', args: '公式:要计算的表达式;出错时返回:如 "" 或 "错误"。', example: '=IFERROR(A1/B1, "")', code: '// 除法出错(除数为0)时显示空白\n=IFERROR(A1/B1, "")\n\n// VLOOKUP 找不到时提示\n=IFERROR(VLOOKUP(D2,A:B,2,0), "未找到")', note: '让表格更干净,不会满屏 #DIV/0!。' },
  { cat: 'logic', name: 'IFNA', zh: 'NA容错', syntax: 'IFNA(公式, 找不到时返回)', desc: '仅在 #N/A 错误时返回指定内容,其它错误照常显示。', args: '公式:表达式;找不到时返回:替代内容。', example: '=IFNA(VLOOKUP(D2,A:B,2,0), "无此员工")', code: '// VLOOKUP 查无此人时友好提示\n=IFNA(VLOOKUP(D2,A:B,2,0), "无此员工")', note: '' },
  { cat: 'logic', name: 'TRUE', zh: '真值', syntax: 'TRUE()', desc: '返回逻辑值真,可直接在公式中使用;FALSE() 返回假。', args: '无参数。', example: '=IF(TRUE, "总是成立", "不会执行")', code: '// 直接使用逻辑值\n=IF(TRUE, "成立", "不成立")\n// 结果:成立\n\n// FALSE 同理\n=IF(FALSE, "成立", "不成立")\n// 结果:不成立', note: '也可直接输入 TRUE / FALSE 不加括号。' },

  /* ============ 文本处理 ============ */
  { cat: 'text', name: 'CONCATENATE', zh: '合并文本', syntax: 'CONCATENATE(文本1, [文本2], ...)', desc: '把多个文本连接成一个字符串。', args: '文本1:必需;文本2...:可选,可用 & 替代。', example: '=CONCATENATE(A2, "年", B2, "月")', code: '// 拼接年月\n=CONCATENATE(A2, "年", B2, "月")\n\n// 用 & 号更简洁,效果相同\n=A2 & "年" & B2 & "月"', note: '& 号是文本连接的简写方式。' },
  { cat: 'text', name: 'TEXTJOIN', zh: '按分隔符连接', syntax: 'TEXTJOIN(分隔符, 是否忽略空值, 文本1, [文本2], ...)', desc: '用指定分隔符把多个文本或区域连接成一个字符串。', args: '分隔符:如 ",";是否忽略空值:TRUE 忽略空单元格;文本:可以是单个单元格或区域。', example: '=TEXTJOIN("、", TRUE, A2:C2)', code: '// 把 A2:C2 用顿号连接,跳过空格\n=TEXTJOIN("、", TRUE, A2:C2)', note: '' },
  { cat: 'text', name: 'CONCAT', zh: '连接区域文本', syntax: 'CONCAT(文本1, [文本2], ...)', desc: '连接多个文本或区域的内容,可一次合并整片区域。', args: '文本:可以是单元格或区域。', example: '=CONCAT(A2:C2)', code: '// 合并 A2:C2 三格内容\n=CONCAT(A2:C2)', note: '与 CONCATENATE 相比,支持直接引用区域。' },
  { cat: 'text', name: 'LEFT', zh: '取左边文本', syntax: 'LEFT(文本, [位数])', desc: '从文本左边截取指定个数的字符。', args: '文本:要截取的文本;位数:可选,缺省为 1。', example: '=LEFT(A2, 3)', code: '// 取身份证前3位\n=LEFT(A2, 3)\n\n// 取手机号前3位(区号)\n=LEFT(A2, 3)', note: '' },
  { cat: 'text', name: 'RIGHT', zh: '取右边文本', syntax: 'RIGHT(文本, [位数])', desc: '从文本右边截取指定个数的字符。', args: '文本:要截取的文本;位数:可选,缺省为 1。', example: '=RIGHT(A2, 4)', code: '// 取身份证后4位\n=RIGHT(A2, 4)', note: '' },
  { cat: 'text', name: 'MID', zh: '取中间文本', syntax: 'MID(文本, 起始位置, 位数)', desc: '从文本中间指定位置截取字符。', args: '文本:要截取的文本;起始位置:从第几个字符开始;位数:取几个。', example: '=MID(A2, 7, 8)', code: '// 取身份证第7位起8位(出生日期)\n=MID(A2, 7, 8)\n\n// 取"张三-北京"中的"北京"\n=MID(A2, 4, 2)', note: '起始位置从 1 开始数。' },
  { cat: 'text', name: 'LEN', zh: '文本长度', syntax: 'LEN(文本)', desc: '返回文本的字符个数。', args: '文本:要统计长度的文本。', example: '=LEN(A2)', code: '// 身份证位数校验\n=LEN(A2)\n// 结果应为 18\n\n// 计算姓名长度\n=LEN("张三")  // 结果 2', note: '' },
  { cat: 'text', name: 'FIND', zh: '查找位置', syntax: 'FIND(要找的文本, 在哪个文本中, [起始位置])', desc: '返回某文本在另一个文本中出现的位置,区分大小写。', args: '要找的文本;在哪个文本中;起始位置:可选。', example: '=FIND("@", A2)', code: '// 找邮箱中 @ 的位置\n=FIND("@", "zhangsan@wps.cn")\n// 结果 9', note: '找不到会返回错误,可用 IFERROR 处理。' },
  { cat: 'text', name: 'SEARCH', zh: '模糊查找位置', syntax: 'SEARCH(要找的文本, 在哪个文本中, [起始位置])', desc: '查找位置,不区分大小写,支持通配符 * 和 ?。', args: '同 FIND,但不区分大小写。', example: '=SEARCH("wps", A2)', code: '// 不区分大小写查找\n=SEARCH("wps", "My WPS file")  // 结果 4', note: '' },
  { cat: 'text', name: 'SUBSTITUTE', zh: '替换文本', syntax: 'SUBSTITUTE(文本, 旧文本, 新文本, [第几次])', desc: '把文本中的指定内容替换成新内容。', args: '文本;旧文本;新文本;第几次:可选,指定替换第几个。', example: '=SUBSTITUTE(A2, " ", "")', code: '// 去掉文本中的空格\n=SUBSTITUTE(A2, " ", "")\n\n// 把"-"替换为"/"\n=SUBSTITUTE("2024-01-01", "-", "/")', note: '' },
  { cat: 'text', name: 'REPLACE', zh: '位置替换', syntax: 'REPLACE(文本, 起始位置, 位数, 新文本)', desc: '按位置替换文本中的字符。', args: '文本;起始位置;位数:要替换几个字符;新文本。', example: '=REPLACE(A2, 4, 4, "****")', code: '// 手机号中间四位打码\n=REPLACE(A2, 4, 4, "****")', note: '' },
  { cat: 'text', name: 'TEXT', zh: '格式转换', syntax: 'TEXT(数值, 格式代码)', desc: '把数字按指定格式显示为文本,如日期、百分比。', args: '数值:要格式化的值;格式代码:如 "yyyy-mm-dd"、"0.00%"。', example: '=TEXT(A2, "yyyy年mm月dd日")', code: '// 日期格式美化\n=TEXT(A2, "yyyy年mm月dd日")\n\n// 显示为百分比\n=TEXT(0.856, "0.0%")  // 85.6%', note: '格式代码中 y=年 m=月 d=日 h=时 s=秒。' },
  { cat: 'text', name: 'UPPER', zh: '大写转换', syntax: 'UPPER(文本)', desc: '把英文字母转换为大写;配套 LOWER() 转小写。', args: '文本:要转换的内容。', example: '=UPPER("wps")', code: '=UPPER("wps")   // WPS\n=LOWER("WPS")   // wps', note: '' },
  { cat: 'text', name: 'TRIM', zh: '去除空格', syntax: 'TRIM(文本)', desc: '删除文本首尾空格,中间多个空格合并为一个。', args: '文本:要去空格的内容。', example: '=TRIM(A2)', code: '// 清理复制来的数据空格\n=TRIM(A2)\n=TRIM("  WPS  学习  ")  // "WPS 学习"', note: '处理从网页复制来的数据必备。' },
  { cat: 'text', name: 'VALUE', zh: '文本转数字', syntax: 'VALUE(文本)', desc: '把看起来像数字的文本转换为真正的数字。', args: '文本:要转换的文本。', example: '=VALUE(A2)', code: '// 文本数字转数字,才能参与计算\n=VALUE("123")  // 123\n=SUM(VALUE(A2:A5))  // 需按 Ctrl+Shift+Enter', note: '' },
  { cat: 'text', name: 'REPT', zh: '重复文本', syntax: 'REPT(文本, 次数)', desc: '把文本重复指定次数。', args: '文本:要重复的内容;次数:重复几遍。', example: '=REPT("★", 5)', code: '// 生成评分星标\n=REPT("★", 5)  // ★★★★★\n\n// 简易进度条\n=REPT("█", B2/10)', note: '' },
  { cat: 'text', name: 'CHAR', zh: '代码转字符', syntax: 'CHAR(数字代码)', desc: '返回数字代码对应的字符,如 10 是换行符。', args: '数字:字符代码。', example: '=CHAR(10)', code: '// 单元格内换行(配合自动换行)\n=A2 & CHAR(10) & B2\n\n// 特殊符号\n=CHAR(9733)  // ★', note: '' },

  /* ============ 日期与时间 ============ */
  { cat: 'date', name: 'TODAY', zh: '今天日期', syntax: 'TODAY()', desc: '返回当前日期,每次打开或计算自动更新。', args: '无参数。', example: '=TODAY()', code: '// 当前日期(自动更新)\n=TODAY()\n\n// 距离到期还有几天\n=TODAY()-A2', note: '注意:返回的是动态日期,每天变化。' },
  { cat: 'date', name: 'NOW', zh: '当前日期时间', syntax: 'NOW()', desc: '返回当前日期和时间。', args: '无参数。', example: '=NOW()', code: '// 当前日期时间\n=NOW()', note: '含时间,若只要日期用 TODAY。' },
  { cat: 'date', name: 'YEAR', zh: '取年份', syntax: 'YEAR(日期)', desc: '从日期中提取年份。', args: '日期:可以是日期或包含日期的单元格。', example: '=YEAR(A2)', code: '// 从入职日期取年份\n=YEAR(A2)  // 2024', note: '' },
  { cat: 'date', name: 'MONTH', zh: '取月份', syntax: 'MONTH(日期)', desc: '从日期中提取月份。', args: '日期:日期或单元格。', example: '=MONTH(A2)', code: '// 从日期取月份\n=MONTH(A2)  // 若 A2=2024/5/1 则 5', note: '' },
  { cat: 'date', name: 'DAY', zh: '取日', syntax: 'DAY(日期)', desc: '从日期中提取日。', args: '日期:日期或单元格。', example: '=DAY(A2)', code: '// 从日期取日\n=DAY(A2)  // 若 A2=2024/5/1 则 1', note: '' },
  { cat: 'date', name: 'DATE', zh: '构造日期', syntax: 'DATE(年, 月, 日)', desc: '根据年、月、日生成日期。', args: '年:数字;月:数字;日:数字。', example: '=DATE(2024, 12, 31)', code: '// 生成指定日期\n=DATE(2024, 12, 31)\n\n// 合同到期日 = 签订日 + 1年\n=DATE(YEAR(A2)+1, MONTH(A2), DAY(A2))', note: '' },
  { cat: 'date', name: 'DATEDIF', zh: '日期差', syntax: 'DATEDIF(开始日期, 结束日期, 单位)', desc: '计算两个日期的差,单位可以是年/月/日。', args: '单位: "Y" 年、"M" 月、"D" 日、"YM" 忽略年算月差、"MD" 忽略年月算日差。', example: '=DATEDIF(A2, TODAY(), "Y")', code: '// 工龄(年)\n=DATEDIF(A2, TODAY(), "Y")\n\n// 年龄\n=DATEDIF(A2, TODAY(), "Y")', note: '单位必须加引号。' },
  { cat: 'date', name: 'WEEKDAY', zh: '星期几', syntax: 'WEEKDAY(日期, [类型])', desc: '返回日期是星期几。', args: '日期;类型:2 表示周一为 1 周日为 7(推荐)。', example: '=WEEKDAY(A2, 2)', code: '// 星期几(1=周一...7=周日)\n=WEEKDAY(A2, 2)\n\n// 显示为"周几"\n="周" & WEEKDAY(A2, 2)', note: '' },
  { cat: 'date', name: 'EDATE', zh: '加减月数', syntax: 'EDATE(日期, 月数)', desc: '返回指定日期之前或之后几个月的日期。', args: '日期;月数:正数往后,负数往前。', example: '=EDATE(A2, 3)', code: '// 3个月后的日期\n=EDATE(A2, 3)\n\n// 1年前\n=EDATE(A2, -12)', note: '' },
  { cat: 'date', name: 'EOMONTH', zh: '月末日期', syntax: 'EOMONTH(日期, 月数)', desc: '返回指定月份的最后一天。', args: '日期;月数:0 表示当月。', example: '=EOMONTH(A2, 0)', code: '// 当月最后一天\n=EOMONTH(A2, 0)\n\n// 下月最后一天\n=EOMONTH(A2, 1)', note: '' },
  { cat: 'date', name: 'HOUR', zh: '取小时', syntax: 'HOUR(时间)', desc: '从时间中提取小时;配套 MINUTE() 取分钟、SECOND() 取秒。', args: '时间:时间值或单元格。', example: '=HOUR(NOW())', code: '=HOUR(NOW())    // 当前小时\n=MINUTE(NOW())  // 当前分钟\n=SECOND(NOW())  // 当前秒', note: '' },
  { cat: 'date', name: 'TIME', zh: '构造时间', syntax: 'TIME(时, 分, 秒)', desc: '根据时分秒生成时间。', args: '时:0-23;分:0-59;秒:0-59。', example: '=TIME(18, 30, 0)', code: '// 生成 18:30\n=TIME(18, 30, 0)', note: '' },
  { cat: 'date', name: 'DAYS', zh: '天数差', syntax: 'DAYS(结束日期, 开始日期)', desc: '计算两个日期相差的天数。', args: '结束日期;开始日期。', example: '=DAYS(TODAY(), A2)', code: '// 距离某日多少天\n=DAYS(TODAY(), A2)', note: '结果可为负数,结束日期在前为正。' },

  /* ============ 查找与引用 ============ */
  { cat: 'lookup', name: 'VLOOKUP', zh: '纵向查找', syntax: 'VLOOKUP(查找值, 表格区域, 返回列号, 匹配方式)', desc: '在表格第一列查找值,返回该行指定列的值,职场最常用函数。', args: '查找值:要找的内容;表格区域:包含查找列的数据区;返回列号:从区域第1列数起;匹配方式:0 精确匹配(常用),1 近似匹配。', example: '=VLOOKUP(D2, A:B, 2, 0)', code: '// 根据员工编号查姓名\n=VLOOKUP(D2, A:B, 2, 0)\n\n// 根据商品名查价格\n=VLOOKUP(D2, A:C, 3, 0)', note: '查找值必须在区域第一列;找不到返回 #N/A,用 IFERROR 处理。' },
  { cat: 'lookup', name: 'HLOOKUP', zh: '横向查找', syntax: 'HLOOKUP(查找值, 表格区域, 返回行号, 匹配方式)', desc: '在表格第一行查找值,返回该列指定行的值。', args: '与 VLOOKUP 类似,只是横向查找。', example: '=HLOOKUP(D2, A1:F3, 3, 0)', code: '// 第一行是科目,按科目查第3行数据\n=HLOOKUP(D2, A1:F3, 3, 0)', note: '数据按行排列时用 HLOOKUP。' },
  { cat: 'lookup', name: 'LOOKUP', zh: '查找(兼容)', syntax: 'LOOKUP(查找值, 查找区域, [返回区域])', desc: '老式查找函数,向后兼容。', args: '查找值;查找区域;返回区域(可选)。', example: '=LOOKUP(D2, A2:A10, B2:B10)', code: '// 传统查找\n=LOOKUP(D2, A2:A10, B2:B10)', note: '建议优先用 VLOOKUP 或 INDEX+MATCH。' },
  { cat: 'lookup', name: 'INDEX', zh: '区域取值', syntax: 'INDEX(区域, 行号, [列号])', desc: '返回区域中指定行列交叉处的值。', args: '区域;行号:第几行;列号:可选。', example: '=INDEX(A1:C10, 3, 2)', code: '// A1:C10 第3行第2列的值\n=INDEX(A1:C10, 3, 2)\n\n// 整列取值\n=INDEX(A:A, 5)', note: '' },
  { cat: 'lookup', name: 'MATCH', zh: '查找位置', syntax: 'MATCH(查找值, 区域, [匹配方式])', desc: '返回查找值在区域中的位置(第几个)。', args: '查找值;区域;匹配方式:0 精确匹配。', example: '=MATCH(D2, A2:A10, 0)', code: '// 找"北京"在第几个\n=MATCH("北京", A2:A10, 0)\n\n// INDEX+MATCH 万能查找\n=INDEX(B2:B10, MATCH(D2, A2:A10, 0))', note: 'INDEX+MATCH 组合比 VLOOKUP 更灵活。' },
  { cat: 'lookup', name: 'ROW', zh: '行号', syntax: 'ROW([单元格])', desc: '返回指定单元格的行号,缺省返回当前行。', args: '单元格:可选。', example: '=ROW(A5)', code: '// 返回行号\n=ROW(A5)   // 5\n=ROW()     // 当前行号\n\n// 生成序号(配合下拉)\n=ROW()-1', note: '' },
  { cat: 'lookup', name: 'COLUMN', zh: '列号', syntax: 'COLUMN([单元格])', desc: '返回指定单元格的列号。', args: '单元格:可选。', example: '=COLUMN(C1)', code: '=COLUMN(C1)  // 3', note: '' },
  { cat: 'lookup', name: 'CHOOSE', zh: '按序号取值', syntax: 'CHOOSE(序号, 值1, [值2], ...)', desc: '根据序号返回对应位置的值。', args: '序号:1 到 254;值1...:候选值。', example: '=CHOOSE(B2, "优", "良", "差")', code: '// B2=1 返回"优",2 返回"良",3 返回"差"\n=CHOOSE(B2, "优", "良", "差")', note: '' },
  { cat: 'lookup', name: 'OFFSET', zh: '偏移引用', syntax: 'OFFSET(起始单元格, 行偏移, 列偏移, [高度], [宽度])', desc: '以某单元格为起点偏移得到新区域引用。', args: '起始单元格;行偏移;列偏移;高度;宽度(后两个可选)。', example: '=OFFSET(A1, 2, 1, 1, 1)', code: '// A1 向下2行向右1列,即 B3\n=OFFSET(A1, 2, 1, 1, 1)\n\n// 动态引用最后N条数据\n=SUM(OFFSET(A1, COUNT(A:A)-5, 0, 5, 1))', note: '偏移可为负数,向上向左。' },
  { cat: 'lookup', name: 'INDIRECT', zh: '间接引用', syntax: 'INDIRECT(文本引用)', desc: '把文本转换成引用,实现动态区域。', args: '文本引用:如 "A1" 或 "Sheet2!A1"。', example: '=INDIRECT("A" & B2)', code: '// 动态拼接单元格地址\n=INDIRECT("A" & B2)\n\n// 引用另一张表\n=INDIRECT("Sheet2!A1")', note: '适合做动态报表。' },
  { cat: 'lookup', name: 'TRANSPOSE', zh: '转置', syntax: 'TRANSPOSE(区域)', desc: '把行列互换,数组公式。', args: '区域:要转置的区域。', example: '=TRANSPOSE(A1:C3)', code: '// 行列互换(选中同尺寸区域后按 Ctrl+Shift+Enter)\n=TRANSPOSE(A1:C3)', note: 'WPS 新版本已支持自动溢出,老版本需按 Ctrl+Shift+Enter。' },

  /* ============ 数学与三角 ============ */
  { cat: 'math', name: 'ABS', zh: '绝对值', syntax: 'ABS(数值)', desc: '返回数值的绝对值,负数变正数。', args: '数值:任意数字。', example: '=ABS(-5)', code: '=ABS(-5)    // 5\n=ABS(A2-B2) // 求差值(不关心谁大)', note: '' },
  { cat: 'math', name: 'ROUND', zh: '四舍五入', syntax: 'ROUND(数值, 位数)', desc: '按指定位数四舍五入。', args: '数值;位数:0 取整,2 保留两位小数。', example: '=ROUND(3.14159, 2)', code: '=ROUND(3.14159, 2)  // 3.14\n=ROUND(3.14159, 0)  // 3\n=ROUND(123.456, -1) // 120', note: '位数可为负数,表示小数点左边。' },
  { cat: 'math', name: 'ROUNDUP', zh: '向上取整', syntax: 'ROUNDUP(数值, 位数)', desc: '远离零向上舍入。', args: '数值;位数。', example: '=ROUNDUP(3.14159, 2)', code: '=ROUNDUP(3.141, 2)  // 3.15\n=ROUNDUP(3.001, 0)  // 4', note: '' },
  { cat: 'math', name: 'ROUNDDOWN', zh: '向下取整', syntax: 'ROUNDDOWN(数值, 位数)', desc: '靠近零向下舍入。', args: '数值;位数。', example: '=ROUNDDOWN(3.999, 0)', code: '=ROUNDDOWN(3.999, 0)  // 3\n=ROUNDDOWN(3.141, 2)   // 3.14', note: '' },
  { cat: 'math', name: 'INT', zh: '取整', syntax: 'INT(数值)', desc: '向下取整为整数。', args: '数值。', example: '=INT(3.9)', code: '=INT(3.9)   // 3\n=INT(-3.9)  // -4 (注意向下取整)', note: '' },
  { cat: 'math', name: 'MOD', zh: '取余数', syntax: 'MOD(被除数, 除数)', desc: '返回两数相除的余数。', args: '被除数;除数。', example: '=MOD(10, 3)', code: '=MOD(10, 3)  // 1\n\n// 判断奇偶\n=IF(MOD(A2,2)=0, "偶数", "奇数")', note: '' },
  { cat: 'math', name: 'POWER', zh: '乘方', syntax: 'POWER(底数, 指数)', desc: '返回数的乘幂。', args: '底数;指数。', example: '=POWER(2, 10)', code: '=POWER(2, 10)  // 1024\n=2^10           // 也可以', note: '' },
  { cat: 'math', name: 'SQRT', zh: '平方根', syntax: 'SQRT(数值)', desc: '返回数值的平方根。', args: '数值:必须非负。', example: '=SQRT(16)', code: '=SQRT(16)  // 4', note: '' },
  { cat: 'math', name: 'PI', zh: '圆周率', syntax: 'PI()', desc: '返回圆周率 π ≈ 3.14159。', args: '无参数。', example: '=PI()', code: '=PI()             // 3.14159265...\n// 圆面积\n=PI()*A2^2', note: '' },
  { cat: 'math', name: 'RAND', zh: '随机数', syntax: 'RAND()', desc: '返回 0 到 1 之间的随机小数。', args: '无参数。', example: '=RAND()', code: '=RAND()  // 0~1 随机小数\n// 1~100 随机整数\n=INT(RAND()*100)+1', note: '每次计算都会变化。' },
  { cat: 'math', name: 'RANDBETWEEN', zh: '随机整数', syntax: 'RANDBETWEEN(最小值, 最大值)', desc: '返回指定范围内的随机整数。', args: '最小值;最大值。', example: '=RANDBETWEEN(1, 100)', code: '=RANDBETWEEN(1, 100)  // 1~100 随机整数\n// 随机抽签\n=INDEX(A2:A50, RANDBETWEEN(1, 49))', note: '' },
  { cat: 'math', name: 'COUNTBLANK', zh: '空单元格计数', syntax: 'COUNTBLANK(区域)', desc: '统计区域中空白单元格的个数。', args: '区域。', example: '=COUNTBLANK(A1:A20)', code: '// 统计空缺的数量\n=COUNTBLANK(A1:A20)', note: '' },
  { cat: 'math', name: 'GCD', zh: '最大公约数', syntax: 'GCD(数值1, 数值2, ...)', desc: '返回一组数的最大公约数。', args: '数值1...。', example: '=GCD(12, 18)', code: '=GCD(12, 18)  // 6', note: '' },
  { cat: 'math', name: 'LCM', zh: '最小公倍数', syntax: 'LCM(数值1, 数值2, ...)', desc: '返回一组数的最小公倍数。', args: '数值1...。', example: '=LCM(4, 6)', code: '=LCM(4, 6)  // 12', note: '' },
  { cat: 'math', name: 'SIGN', zh: '符号', syntax: 'SIGN(数值)', desc: '正数返回 1,负数返回 -1,零返回 0。', args: '数值。', example: '=SIGN(-8)', code: '=SIGN(-8)  // -1\n=IF(SIGN(B2-A2)=1, "增长", "下降")', note: '' },
  { cat: 'math', name: 'TRUNC', zh: '截断', syntax: 'TRUNC(数值, [位数])', desc: '直接截断小数部分,不四舍五入。', args: '数值;位数:可选。', example: '=TRUNC(3.999)', code: '=TRUNC(3.999)  // 3\n=TRUNC(3.14159, 2)  // 3.14', note: '' },

  /* ============ 其它常用 ============ */
  { cat: 'other', name: 'HYPERLINK', zh: '超链接', syntax: 'HYPERLINK(链接地址, [显示文字])', desc: '创建可点击的超链接。', args: '链接地址:网址或文件路径;显示文字:可选。', example: '=HYPERLINK("https://www.wps.cn", "WPS官网")', code: '=HYPERLINK("https://www.wps.cn", "WPS官网")\n\n// 链接到本地文件\n=HYPERLINK("D:\\报告.docx", "打开报告")', note: '' },
  { cat: 'other', name: 'CELL', zh: '单元格信息', syntax: 'CELL(信息类型, [单元格])', desc: '返回单元格的格式、位置等信息。', args: '信息类型:"address" 地址、"row" 行号、"col" 列号。', example: '=CELL("address", B5)', code: '=CELL("address", B5)  // $B$5', note: '' },
  { cat: 'other', name: 'N', zh: '转数值', syntax: 'N(值)', desc: '把逻辑值转成数值,文本一律返回 0。', args: '值:TRUE=1,FALSE=0,日期转为序列号,文本返回 0。', example: '=N(TRUE)', code: '=N(TRUE)   // 1\n=N(FALSE)  // 0\n=N("5")    // 0,文本不会被转换', note: '想转换文本数字请用 VALUE 函数。' },
  { cat: 'other', name: 'INFO', zh: '环境信息', syntax: 'INFO(类型)', desc: '返回系统环境信息,如操作系统。', args: '类型:"system" 操作系统等。', example: '=INFO("system")', code: '=INFO("system")  // Windows_NT', note: '' },
  { cat: 'other', name: 'ISBLANK', zh: '是否空白', syntax: 'ISBLANK(单元格)', desc: '单元格为空返回 TRUE。', args: '单元格。', example: '=IF(ISBLANK(A2), "未填写", "已填写")', code: '=IF(ISBLANK(A2), "未填写", "已填写")', note: 'IS 家族还有 ISNUMBER、ISTEXT 等。' },
  { cat: 'other', name: 'ISNUMBER', zh: '是否数字', syntax: 'ISNUMBER(值)', desc: '值是数字返回 TRUE。', args: '值。', example: '=IF(ISNUMBER(A2), "数字", "非数字")', code: '=IF(ISNUMBER(A2), "数字", "非数字")', note: '' },
  { cat: 'other', name: 'ISTEXT', zh: '是否文本', syntax: 'ISTEXT(值)', desc: '值是文本返回 TRUE。', args: '值。', example: '=IF(ISTEXT(A2), "文本", "非文本")', code: '=IF(ISTEXT(A2), "文本", "非文本")', note: '' },
  { cat: 'other', name: 'TYPE', zh: '数据类型', syntax: 'TYPE(值)', desc: '返回值的类型代码:1 数字、2 文本、4 逻辑值。', args: '值。', example: '=TYPE(A2)', code: '=TYPE(123)  // 1\n=TYPE("a")  // 2', note: '' }
];
