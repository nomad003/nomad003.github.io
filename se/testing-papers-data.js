/* 软件测试方向代表论文全景。数据截至 2026-12-31，来源见 se/testing-papers.html。
 * 字段：id, year, title, authors, venue, category, categoryKey, tags, url, summary, whyItMatters, award（仅核对过的获奖论文）。
 * 不要改标题、作者、会议、年份、链接或中文说明。
 */
window.SE_TESTING = {
  "title": "软件测试方向代表论文全景",
  "checked_date": "2026-12-31",
  "categories": [
    {
      "key": "foundations",
      "name": "测试基础与自动生成"
    },
    {
      "key": "pbt-fuzzing",
      "name": "基于性质的测试与模糊测试"
    },
    {
      "key": "symbolic",
      "name": "符号执行与混合测试"
    },
    {
      "key": "mutation",
      "name": "变异测试"
    },
    {
      "key": "differential-metamorphic",
      "name": "差分测试与蜕变测试"
    },
    {
      "key": "regression-ci",
      "name": "回归测试、Flaky Test 与工业 CI"
    },
    {
      "key": "formal-ai",
      "name": "形式化验证与 AI/Agent 时代测试"
    }
  ],
  "sources": [
    "Crossref REST API (metadata by DOI)",
    "USENIX conference pages (KLEE, AFL++, QSYM, PQS)",
    "NDSS Symposium page (Automated Whitebox Fuzz Testing)",
    "arXiv (Metamorphic Testing 1998 report, JiTTest papers, How Software Will Get So Reliable With Proof)",
    "nomad003.github.io/se/influential-papers.html and its award lists (award verification)"
  ],
  "notes": [
    "award 字段只在能从会议或 SIGSOFT 官方获奖名单核对到时才填写。",
    "McKeeman 1998 没有 DOI，原始 PDF 的 Internet Archive 存档当前返回 429，url 使用 Internet Archive Scholar (fatcat) 的书目记录页。",
    "Metamorphic Testing 1998 原文是 HKUST 技术报告 HKUST-CS98-01，url 使用 arXiv 上的公开版本。",
    "FSE Companion 指 FSE 的 companion proceedings，Crossref 记录如此。"
  ],
  "papers": [
    {
      "id": "goodenough-gerhart-1975",
      "year": 1975,
      "title": "Toward a Theory of Test Data Selection",
      "authors": "John B. Goodenough, Susan L. Gerhart",
      "venue": "IEEE Transactions on Software Engineering",
      "category": "测试基础与自动生成",
      "categoryKey": "foundations",
      "tags": [
        "测试充分性",
        "测试数据选择",
        "可靠性"
      ],
      "url": "https://doi.org/10.1109/tse.1975.6312836",
      "summary": "讨论什么样的测试数据选择准则才算充分，给出了可靠性和有效性两个概念，用来判断一组测试能否说明程序正确。",
      "whyItMatters": "它把测试从凭经验挑用例，变成可以讨论充分性条件的理论问题。"
    },
    {
      "id": "weyuker-1982",
      "year": 1982,
      "title": "On Testing Non-Testable Programs",
      "authors": "E. J. Weyuker",
      "venue": "The Computer Journal",
      "category": "测试基础与自动生成",
      "categoryKey": "foundations",
      "tags": [
        "测试预言",
        "不可测程序",
        "伪预言"
      ],
      "url": "https://doi.org/10.1093/comjnl/25.4.465",
      "summary": "分析没有现成正确答案可比对的程序怎么测试，讨论了用简化版本、多版本或已知性质来充当伪预言的办法。",
      "whyItMatters": "测试预言问题最早在这里被正面提出，后来的蜕变测试和差分测试都在回应它。"
    },
    {
      "id": "rapps-weyuker-1985",
      "year": 1985,
      "title": "Selecting Software Test Data Using Data Flow Information",
      "authors": "S. Rapps, E. J. Weyuker",
      "venue": "IEEE Transactions on Software Engineering",
      "category": "测试基础与自动生成",
      "categoryKey": "foundations",
      "tags": [
        "数据流测试",
        "覆盖准则",
        "测试充分性"
      ],
      "url": "https://doi.org/10.1109/tse.1985.232226",
      "summary": "根据变量的定义和使用关系定义一族数据流覆盖准则，并分析这些准则之间的包含关系。",
      "whyItMatters": "数据流覆盖成为语句覆盖、分支覆盖之外常用的结构化测试准则。"
    },
    {
      "id": "miller-1990",
      "year": 1990,
      "title": "An Empirical Study of the Reliability of UNIX Utilities",
      "authors": "Barton P. Miller, Lars Fredriksen, Bryan So",
      "venue": "Communications of the ACM",
      "category": "测试基础与自动生成",
      "categoryKey": "foundations",
      "tags": [
        "随机测试",
        "模糊测试起源",
        "UNIX"
      ],
      "url": "https://doi.org/10.1145/96267.96279",
      "summary": "向大量 UNIX 命令行工具输入随机字符流，统计有多少程序崩溃或挂起，并分析崩溃原因。",
      "whyItMatters": "这种随机输入的做法后来发展成模糊测试。"
    },
    {
      "id": "richardson-1992",
      "year": 1992,
      "title": "Specification-Based Test Oracles for Reactive Systems",
      "authors": "Debra J. Richardson, Stephanie Leif Aha, T. Owen O'Malley",
      "venue": "ICSE 1992",
      "category": "测试基础与自动生成",
      "categoryKey": "foundations",
      "tags": [
        "测试预言",
        "规格说明",
        "反应式系统"
      ],
      "award": "ACM SIGSOFT Impact Paper Award (Retrospective, 2012)",
      "url": "https://doi.org/10.1145/143062.143100",
      "summary": "研究如何从形式化规格说明自动导出测试预言，用来判断反应式系统的输出是否符合规格。",
      "whyItMatters": "它说明预言可以从规格里生成，不必全靠人工写断言。"
    },
    {
      "id": "ernst-1999",
      "year": 1999,
      "title": "Dynamically Discovering Likely Program Invariants to Support Program Evolution",
      "authors": "Michael D. Ernst, Jake Cockrell, William G. Griswold, David Notkin",
      "venue": "ICSE 1999",
      "category": "测试基础与自动生成",
      "categoryKey": "foundations",
      "tags": [
        "Daikon",
        "动态不变式",
        "测试预言"
      ],
      "award": "ACM SIGSOFT Impact Paper Award 2013",
      "url": "https://doi.org/10.1145/302405.302467",
      "summary": "提出 Daikon，在程序运行时观察变量取值，推断出可能成立的不变式，例如某个变量始终大于零。",
      "whyItMatters": "推断出的不变式可以作为候选断言和测试预言，也被用于理解程序行为。"
    },
    {
      "id": "jackson-vaziri-2000",
      "year": 2000,
      "title": "Finding Bugs with a Constraint Solver",
      "authors": "Daniel Jackson, Mandana Vaziri",
      "venue": "ISSTA 2000",
      "category": "测试基础与自动生成",
      "categoryKey": "foundations",
      "tags": [
        "约束求解",
        "Alloy",
        "测试生成"
      ],
      "award": "ACM SIGSOFT Impact Paper Award 2016",
      "url": "https://doi.org/10.1145/347324.383378",
      "summary": "用 Alloy 描述程序的前置条件和后置条件，交给约束求解器找出违反规格的输入，再还原成具体测试用例。",
      "whyItMatters": "把生成测试输入转成约束求解问题，是后来很多规格驱动测试工具的思路来源。"
    },
    {
      "id": "boyapati-2002",
      "year": 2002,
      "title": "Korat: Automated Testing Based on Java Predicates",
      "authors": "Chandrasekhar Boyapati, Sarfraz Khurshid, Darko Marinov",
      "venue": "ISSTA 2002",
      "category": "测试基础与自动生成",
      "categoryKey": "foundations",
      "tags": [
        "Korat",
        "结构化输入",
        "有界穷举"
      ],
      "award": "ACM SIGSOFT Impact Paper Award 2012",
      "url": "https://doi.org/10.1145/566172.566191",
      "summary": "给定用 Java 谓词写出的输入合法性条件，Korat 在给定规模内穷举生成所有满足条件的结构，例如合法的红黑树，再拿来测试方法。",
      "whyItMatters": "它解决了复杂结构输入难以随机生成的问题，生成的输入天然合法。"
    },
    {
      "id": "mcminn-2004",
      "year": 2004,
      "title": "Search-Based Software Test Data Generation: A Survey",
      "authors": "Phil McMinn",
      "venue": "Software Testing, Verification and Reliability",
      "category": "测试基础与自动生成",
      "categoryKey": "foundations",
      "tags": [
        "搜索式测试",
        "综述",
        "测试数据生成"
      ],
      "url": "https://doi.org/10.1002/stvr.294",
      "summary": "综述用爬山法、遗传算法等搜索方法生成测试数据的工作，按结构测试、功能测试等目标分类。",
      "whyItMatters": "搜索式测试生成后来的代表工具 EvoSuite 就建立在这条路线上。"
    },
    {
      "id": "pacheco-2007",
      "year": 2007,
      "title": "Feedback-Directed Random Test Generation",
      "authors": "Carlos Pacheco, Shuvendu K. Lahiri, Michael D. Ernst, Thomas Ball",
      "venue": "ICSE 2007",
      "category": "测试基础与自动生成",
      "categoryKey": "foundations",
      "tags": [
        "Randoop",
        "随机测试",
        "反馈导向"
      ],
      "award": "ICSE Most Influential Paper 2017",
      "url": "https://doi.org/10.1109/icse.2007.37",
      "summary": "提出 Randoop，随机拼接方法调用序列，并用之前执行的结果过滤掉冗余或非法的序列，同时把执行结果固化成回归断言。",
      "whyItMatters": "反馈导向的随机测试能在很少人工投入下找出真实缺陷，成为 Java 测试生成的常用基线。"
    },
    {
      "id": "fraser-arcuri-2011",
      "year": 2011,
      "title": "EvoSuite: Automatic Test Suite Generation for Object-Oriented Software",
      "authors": "Gordon Fraser, Andrea Arcuri",
      "venue": "ESEC/FSE 2011",
      "category": "测试基础与自动生成",
      "categoryKey": "foundations",
      "tags": [
        "EvoSuite",
        "搜索式测试",
        "Java"
      ],
      "award": "ACM SIGSOFT Impact Paper Award 2023",
      "url": "https://doi.org/10.1145/2025113.2025179",
      "summary": "介绍 EvoSuite 工具，用遗传算法为 Java 类自动生成带断言的 JUnit 测试套件，以覆盖率为优化目标。",
      "whyItMatters": "EvoSuite 成为自动单元测试生成研究中最常用的工具和比较基线之一。"
    },
    {
      "id": "inozemtseva-holmes-2014",
      "year": 2014,
      "title": "Coverage Is Not Strongly Correlated with Test Suite Effectiveness",
      "authors": "Laura Inozemtseva, Reid Holmes",
      "venue": "ICSE 2014",
      "category": "测试基础与自动生成",
      "categoryKey": "foundations",
      "tags": [
        "覆盖率",
        "测试有效性",
        "实证研究"
      ],
      "award": "ICSE Most Influential Paper 2024",
      "url": "https://doi.org/10.1145/2568225.2568271",
      "summary": "在控制测试套件规模后，测量语句、分支等覆盖率与发现缺陷能力之间的相关性，发现相关性并不强。",
      "whyItMatters": "它提醒大家覆盖率高不等于测试有效，评估测试质量需要看断言和能否发现真实缺陷。"
    },
    {
      "id": "just-2014-defects4j",
      "year": 2014,
      "title": "Defects4J: A Database of Existing Faults to Enable Controlled Testing Studies for Java Programs",
      "authors": "René Just, Darioush Jalali, Michael D. Ernst",
      "venue": "ISSTA 2014",
      "category": "测试基础与自动生成",
      "categoryKey": "foundations",
      "tags": [
        "Defects4J",
        "真实缺陷",
        "基准数据集"
      ],
      "award": "ISSTA Impact Paper Award 2024",
      "url": "https://doi.org/10.1145/2610384.2628055",
      "summary": "收集多个 Java 开源项目中已修复的真实缺陷，提供可复现的缺陷版本、修复版本和配套测试。",
      "whyItMatters": "Defects4J 成为评估测试生成、缺陷定位和自动修复方法的标准数据集。"
    },
    {
      "id": "barr-2015",
      "year": 2015,
      "title": "The Oracle Problem in Software Testing: A Survey",
      "authors": "Earl T. Barr, Mark Harman, Phil McMinn, Muzammil Shahbaz, Shin Yoo",
      "venue": "IEEE Transactions on Software Engineering",
      "category": "测试基础与自动生成",
      "categoryKey": "foundations",
      "tags": [
        "测试预言",
        "综述",
        "蜕变测试"
      ],
      "url": "https://doi.org/10.1109/tse.2014.2372785",
      "summary": "系统梳理测试预言问题的研究，包括规格说明预言、隐式预言、人工预言，以及蜕变测试等缓解办法。",
      "whyItMatters": "它把判断输出对不对这个问题单独拎出来整理，是理解各类测试方法为何存在的入口。"
    },
    {
      "id": "claessen-hughes-2000",
      "year": 2000,
      "title": "QuickCheck: A Lightweight Tool for Random Testing of Haskell Programs",
      "authors": "Koen Claessen, John Hughes",
      "venue": "ICFP 2000",
      "category": "基于性质的测试与模糊测试",
      "categoryKey": "pbt-fuzzing",
      "tags": [
        "QuickCheck",
        "基于性质的测试",
        "随机测试"
      ],
      "url": "https://doi.org/10.1145/351240.351266",
      "summary": "提出 QuickCheck，开发者写出程序应满足的性质，工具自动生成大量随机输入检查性质是否成立，失败时自动缩小出最小反例。",
      "whyItMatters": "基于性质的测试由此普及，后来被移植到 Erlang、Python 等很多语言。"
    },
    {
      "id": "godefroid-2008",
      "year": 2008,
      "title": "Automated Whitebox Fuzz Testing",
      "authors": "Patrice Godefroid, Michael Y. Levin, David Molnar",
      "venue": "NDSS 2008",
      "category": "基于性质的测试与模糊测试",
      "categoryKey": "pbt-fuzzing",
      "tags": [
        "SAGE",
        "白盒模糊测试",
        "动态符号执行"
      ],
      "url": "https://www.ndss-symposium.org/ndss2008/automated-whitebox-fuzz-testing/",
      "summary": "提出 SAGE，在 x86 指令层面记录程序执行，符号化收集路径约束，逐个取反求解，生成能走新路径的输入文件。",
      "whyItMatters": "白盒模糊测试在 Windows 程序中找到了黑盒模糊测试漏掉的漏洞，微软后来把它用于上线前的安全测试。"
    },
    {
      "id": "bohme-2016",
      "year": 2016,
      "title": "Coverage-based Greybox Fuzzing as Markov Chain",
      "authors": "Marcel Böhme, Van-Thuan Pham, Abhik Roychoudhury",
      "venue": "CCS 2016",
      "category": "基于性质的测试与模糊测试",
      "categoryKey": "pbt-fuzzing",
      "tags": [
        "AFLFast",
        "灰盒模糊测试",
        "能量调度"
      ],
      "url": "https://doi.org/10.1145/2976749.2978428",
      "summary": "把覆盖率导向的灰盒模糊测试建模为马尔可夫链，提出 AFLFast，把更多变异机会分给能到达低频路径的种子。",
      "whyItMatters": "它改进了 AFL 的种子调度策略，说明调度本身就能明显提升发现路径和缺陷的速度。"
    },
    {
      "id": "bohme-2017",
      "year": 2017,
      "title": "Directed Greybox Fuzzing",
      "authors": "Marcel Böhme, Van-Thuan Pham, Manh-Dung Nguyen, Abhik Roychoudhury",
      "venue": "CCS 2017",
      "category": "基于性质的测试与模糊测试",
      "categoryKey": "pbt-fuzzing",
      "tags": [
        "定向模糊测试",
        "补丁测试",
        "AFLGo"
      ],
      "url": "https://doi.org/10.1145/3133956.3134020",
      "summary": "提出定向灰盒模糊测试 AFLGo，用种子到目标代码位置的距离来分配能量，让测试集中到指定的可疑代码。",
      "whyItMatters": "补丁测试和崩溃复现只关心特定位置，定向模糊测试比追求整体覆盖更合适。"
    },
    {
      "id": "klees-2018",
      "year": 2018,
      "title": "Evaluating Fuzz Testing",
      "authors": "George Klees, Andrew Ruef, Benji Cooper, Shiyi Wei, Michael Hicks",
      "venue": "CCS 2018",
      "category": "基于性质的测试与模糊测试",
      "categoryKey": "pbt-fuzzing",
      "tags": [
        "模糊测试评估",
        "实验方法",
        "实证研究"
      ],
      "url": "https://doi.org/10.1145/3243734.3243804",
      "summary": "调查已发表的模糊测试论文的实验设置，指出运行次数不足、缺少统计检验、基准选择不当等常见问题，并给出评估建议。",
      "whyItMatters": "它为模糊测试实验立了方法规范，之后的论文普遍开始报告多次运行和统计显著性。"
    },
    {
      "id": "lemieux-sen-2018",
      "year": 2018,
      "title": "FairFuzz: A Targeted Mutation Strategy for Increasing Greybox Fuzz Testing Coverage",
      "authors": "Caroline Lemieux, Koushik Sen",
      "venue": "ASE 2018",
      "category": "基于性质的测试与模糊测试",
      "categoryKey": "pbt-fuzzing",
      "tags": [
        "FairFuzz",
        "稀有分支",
        "变异策略"
      ],
      "url": "https://doi.org/10.1145/3238147.3238176",
      "summary": "提出 FairFuzz，自动找出很少被执行到的分支，在变异时保持这些分支仍被命中，从而更快覆盖难以到达的代码。",
      "whyItMatters": "针对稀有分支做定向变异，是提升灰盒模糊测试覆盖率的一类有效做法。"
    },
    {
      "id": "aschermann-2019",
      "year": 2019,
      "title": "REDQUEEN: Fuzzing with Input-to-State Correspondence",
      "authors": "Cornelius Aschermann, Sergej Schumilo, Tim Blazytko, Robert Gawlik, Thorsten Holz",
      "venue": "NDSS 2019",
      "category": "基于性质的测试与模糊测试",
      "categoryKey": "pbt-fuzzing",
      "tags": [
        "REDQUEEN",
        "输入与状态对应",
        "魔术字节"
      ],
      "url": "https://doi.org/10.14722/ndss.2019.23371",
      "summary": "观察到输入中的字节常常直接出现在程序比较指令的一侧，REDQUEEN 利用这种对应关系直接修补输入，绕过魔术字节和校验和检查。",
      "whyItMatters": "它用轻量的运行时观察处理魔术字节这类难以随机猜中的检查，不必依赖污点分析或符号执行。"
    },
    {
      "id": "padhye-2019",
      "year": 2019,
      "title": "Semantic Fuzzing with Zest",
      "authors": "Rohan Padhye, Caroline Lemieux, Koushik Sen, Mike Papadakis, Yves Le Traon",
      "venue": "ISSTA 2019",
      "category": "基于性质的测试与模糊测试",
      "categoryKey": "pbt-fuzzing",
      "tags": [
        "Zest",
        "基于性质的测试",
        "结构化输入"
      ],
      "url": "https://doi.org/10.1145/3293882.3330576",
      "summary": "提出 Zest，把基于性质的测试中的生成器与覆盖率导向的模糊测试结合，在生成器的参数空间里做变异，保证输入语法有效，同时探索语义层面的行为。",
      "whyItMatters": "它让模糊测试能深入处理结构化输入的程序，而不只停在解析器的语法检查阶段。"
    },
    {
      "id": "fioraldi-2020",
      "year": 2020,
      "title": "AFL++: Combining Incremental Steps of Fuzzing Research",
      "authors": "Andrea Fioraldi, Dominik Maier, Heiko Eißfeldt, Marc Heuse",
      "venue": "WOOT 2020",
      "category": "基于性质的测试与模糊测试",
      "categoryKey": "pbt-fuzzing",
      "tags": [
        "AFL++",
        "灰盒模糊测试",
        "工具集成"
      ],
      "url": "https://www.usenix.org/conference/woot20/presentation/fioraldi",
      "summary": "介绍 AFL++，把多项模糊测试研究中的改进整合进 AFL，包括调度、变异、插桩和自定义扩展接口。",
      "whyItMatters": "AFL++ 成为社区维护的主流模糊测试工具，也是很多新方法做比较的基线。"
    },
    {
      "id": "manes-2021",
      "year": 2021,
      "title": "The Art, Science, and Engineering of Fuzzing: A Survey",
      "authors": "Valentin J. M. Manès, HyungSeok Han, Choongwoo Han, Sang Kil Cha, Manuel Egele, Edward J. Schwartz, Maverick Woo",
      "venue": "IEEE Transactions on Software Engineering",
      "category": "基于性质的测试与模糊测试",
      "categoryKey": "pbt-fuzzing",
      "tags": [
        "模糊测试",
        "综述",
        "分类框架"
      ],
      "url": "https://doi.org/10.1109/tse.2019.2946563",
      "summary": "把模糊测试流程拆成预处理、调度、输入生成、执行评估等阶段，按各阶段的设计选择整理已有工作。",
      "whyItMatters": "这套分阶段框架方便比较不同模糊测试工具到底在哪一步做了改进。"
    },
    {
      "id": "goldstein-2024",
      "year": 2024,
      "title": "Property-Based Testing in Practice",
      "authors": "Harrison Goldstein, Joseph W. Cutler, Daniel Dickstein, Benjamin C. Pierce, Andrew Head",
      "venue": "ICSE 2024",
      "category": "基于性质的测试与模糊测试",
      "categoryKey": "pbt-fuzzing",
      "tags": [
        "基于性质的测试",
        "用户研究",
        "实践经验"
      ],
      "url": "https://doi.org/10.1145/3597503.3639581",
      "summary": "通过访谈和观察研究开发者在实际项目中如何编写性质、调试失败用例，总结使用基于性质的测试时遇到的困难。",
      "whyItMatters": "它从使用者角度说明基于性质的测试难点不只在工具，也在怎么想出有用的性质。"
    },
    {
      "id": "xia-2024",
      "year": 2024,
      "title": "Fuzz4All: Universal Fuzzing with Large Language Models",
      "authors": "Chunqiu Steven Xia, Matteo Paltenghi, Jia Le Tian, Michael Pradel, Lingming Zhang",
      "venue": "ICSE 2024",
      "category": "基于性质的测试与模糊测试",
      "categoryKey": "pbt-fuzzing",
      "tags": [
        "Fuzz4All",
        "大语言模型",
        "编译器模糊测试"
      ],
      "url": "https://doi.org/10.1145/3597503.3639121",
      "summary": "提出 Fuzz4All，用大语言模型把文档、示例代码等资料整理成提示，再让模型持续生成和变异目标语言的输入，可用于多种编程语言。",
      "whyItMatters": "它展示了大语言模型可以充当通用的输入生成器，减少为每种语言单独写生成器的工作。"
    },
    {
      "id": "king-1976",
      "year": 1976,
      "title": "Symbolic Execution and Program Testing",
      "authors": "James C. King",
      "venue": "Communications of the ACM",
      "category": "符号执行与混合测试",
      "categoryKey": "symbolic",
      "tags": [
        "符号执行",
        "路径条件",
        "测试生成"
      ],
      "url": "https://doi.org/10.1145/360248.360252",
      "summary": "介绍符号执行，用符号代替具体输入执行程序，为每条路径收集条件，再求解得到能走到该路径的输入。",
      "whyItMatters": "符号执行的基本框架在这里确立，后来的 DART、CUTE、KLEE 都在这个框架上扩展。"
    },
    {
      "id": "visser-2004",
      "year": 2004,
      "title": "Test Input Generation with Java PathFinder",
      "authors": "Willem Visser, Corina S. Păsăreanu, Sarfraz Khurshid",
      "venue": "ISSTA 2004",
      "category": "符号执行与混合测试",
      "categoryKey": "symbolic",
      "tags": [
        "Java PathFinder",
        "模型检验",
        "符号执行"
      ],
      "award": "ISSTA Retrospective Paper Award 2018",
      "url": "https://doi.org/10.1145/1007512.1007526",
      "summary": "在 Java PathFinder 模型检验器上加入符号执行，把具体执行和符号执行结合，为带复杂输入结构的 Java 程序生成测试输入。",
      "whyItMatters": "它把模型检验和符号执行结合起来用于测试生成。"
    },
    {
      "id": "godefroid-2005",
      "year": 2005,
      "title": "DART: Directed Automated Random Testing",
      "authors": "Patrice Godefroid, Nils Klarlund, Koushik Sen",
      "venue": "PLDI 2005",
      "category": "符号执行与混合测试",
      "categoryKey": "symbolic",
      "tags": [
        "DART",
        "混合测试",
        "动态测试生成"
      ],
      "url": "https://doi.org/10.1145/1065010.1065036",
      "summary": "提出 DART，从随机输入开始具体执行程序，同时收集路径约束，对约束取反求解得到走新路径的输入，从而系统地遍历路径。",
      "whyItMatters": "具体执行与符号执行结合的混合测试由此开始，缓解了纯符号执行处理外部环境调用的困难。"
    },
    {
      "id": "sen-2005",
      "year": 2005,
      "title": "CUTE: A Concolic Unit Testing Engine for C",
      "authors": "Koushik Sen, Darko Marinov, Gul Agha",
      "venue": "ESEC/FSE 2005",
      "category": "符号执行与混合测试",
      "categoryKey": "symbolic",
      "tags": [
        "CUTE",
        "混合测试",
        "指针"
      ],
      "award": "ACM SIGSOFT Impact Paper Award 2019",
      "url": "https://doi.org/10.1145/1095430.1081750",
      "summary": "提出 CUTE，对 C 程序同时做具体执行和符号执行，并处理指针约束和动态数据结构，为单元测试生成输入。",
      "whyItMatters": "concolic 这个说法由这条路线推广开来，它把混合测试扩展到带指针的 C 程序。"
    },
    {
      "id": "cadar-2008",
      "year": 2008,
      "title": "KLEE: Unassisted and Automatic Generation of High-Coverage Tests for Complex Systems Programs",
      "authors": "Cristian Cadar, Daniel Dunbar, Dawson Engler",
      "venue": "OSDI 2008",
      "category": "符号执行与混合测试",
      "categoryKey": "symbolic",
      "tags": [
        "KLEE",
        "符号执行",
        "高覆盖率"
      ],
      "url": "https://www.usenix.org/conference/osdi-08/klee-unassisted-and-automatic-generation-high-coverage-tests-complex-systems",
      "summary": "提出 KLEE，在 LLVM 中间代码上做符号执行，通过紧凑的状态表示和查询优化，为 GNU Coreutils 等系统程序生成高覆盖率测试，并找出真实缺陷。",
      "whyItMatters": "KLEE 成为符号执行研究和教学中最常用的开源工具之一。"
    },
    {
      "id": "person-2008",
      "year": 2008,
      "title": "Differential Symbolic Execution",
      "authors": "Suzette Person, Matthew B. Dwyer, Sebastian Elbaum, Corina S. Păsăreanu",
      "venue": "FSE 2008",
      "category": "符号执行与混合测试",
      "categoryKey": "symbolic",
      "tags": [
        "差分符号执行",
        "程序变更",
        "回归测试"
      ],
      "award": "FSE Test of Time Award 2018",
      "url": "https://doi.org/10.1145/1453101.1453131",
      "summary": "提出差分符号执行，对程序修改前后的版本做符号执行并比较路径行为，找出修改实际影响了哪些行为。",
      "whyItMatters": "它把符号执行用于分析代码变更的影响，服务于回归测试。"
    },
    {
      "id": "chipounov-2011",
      "year": 2011,
      "title": "S2E: A Platform for In-Vivo Multi-Path Analysis of Software Systems",
      "authors": "Vitaly Chipounov, Volodymyr Kuznetsov, George Candea",
      "venue": "ASPLOS 2011",
      "category": "符号执行与混合测试",
      "categoryKey": "symbolic",
      "tags": [
        "S2E",
        "选择性符号执行",
        "系统软件"
      ],
      "url": "https://doi.org/10.1145/1961296.1950396",
      "summary": "提出 S2E，在虚拟机中对整个软件栈做选择性符号执行，只符号化关心的部分，其余部分具体执行，从而分析真实环境下的系统软件。",
      "whyItMatters": "它让符号执行可以用于包含库、驱动和内核的完整系统，而不需要为环境写模型。"
    },
    {
      "id": "geldenhuys-2012",
      "year": 2012,
      "title": "Probabilistic Symbolic Execution",
      "authors": "Jaco Geldenhuys, Matthew B. Dwyer, Willem Visser",
      "venue": "ISSTA 2012",
      "category": "符号执行与混合测试",
      "categoryKey": "symbolic",
      "tags": [
        "概率符号执行",
        "路径概率",
        "可靠性"
      ],
      "award": "ISSTA Impact Paper Award 2022",
      "url": "https://doi.org/10.1145/2338965.2336773",
      "summary": "提出概率符号执行，在符号执行得到的路径条件上计算路径被执行的概率，用于估计可靠性或分析信息泄露。",
      "whyItMatters": "它把符号执行从找路径扩展到量化路径发生的可能性。"
    },
    {
      "id": "anand-2012",
      "year": 2012,
      "title": "Automated Concolic Testing of Smartphone Apps",
      "authors": "Saswat Anand, Mayur Naik, Mary Jean Harrold, Hongseok Yang",
      "venue": "FSE 2012",
      "category": "符号执行与混合测试",
      "categoryKey": "symbolic",
      "tags": [
        "混合测试",
        "Android",
        "事件序列"
      ],
      "award": "FSE Test of Time Award 2022",
      "url": "https://doi.org/10.1145/2393596.2393666",
      "summary": "将混合测试用于 Android 应用，生成事件序列，并处理 GUI 事件和应用框架带来的路径约束。",
      "whyItMatters": "它展示了混合测试可以扩展到事件驱动的移动应用。"
    },
    {
      "id": "cadar-sen-2013",
      "year": 2013,
      "title": "Symbolic Execution for Software Testing: Three Decades Later",
      "authors": "Cristian Cadar, Koushik Sen",
      "venue": "Communications of the ACM",
      "category": "符号执行与混合测试",
      "categoryKey": "symbolic",
      "tags": [
        "符号执行",
        "综述",
        "路径爆炸"
      ],
      "url": "https://doi.org/10.1145/2408776.2408795",
      "summary": "回顾符号执行三十多年的发展，讨论路径爆炸、约束求解、环境建模等主要挑战以及应对方法。",
      "whyItMatters": "这是了解符号执行现状和难点的简明综述。"
    },
    {
      "id": "stephens-2016",
      "year": 2016,
      "title": "Driller: Augmenting Fuzzing Through Selective Symbolic Execution",
      "authors": "Nick Stephens, John Grosen, Christopher Salls, Andrew Dutcher, Ruoyu Wang, Jacopo Corbetta, Yan Shoshitaishvili, Christopher Kruegel, Giovanni Vigna",
      "venue": "NDSS 2016",
      "category": "符号执行与混合测试",
      "categoryKey": "symbolic",
      "tags": [
        "Driller",
        "混合模糊测试",
        "选择性符号执行"
      ],
      "url": "https://doi.org/10.14722/ndss.2016.23368",
      "summary": "提出 Driller，平时用模糊测试快速探索，当覆盖率停滞时再用选择性符号执行求解难以通过的条件，生成新输入交回模糊测试。",
      "whyItMatters": "它是混合模糊测试的代表工作，让两种方法各自处理擅长的部分。"
    },
    {
      "id": "yun-2018",
      "year": 2018,
      "title": "QSYM: A Practical Concolic Execution Engine Tailored for Hybrid Fuzzing",
      "authors": "Insu Yun, Sangho Lee, Meng Xu, Yeongjin Jang, Taesoo Kim",
      "venue": "USENIX Security 2018",
      "category": "符号执行与混合测试",
      "categoryKey": "symbolic",
      "tags": [
        "QSYM",
        "混合模糊测试",
        "混合执行"
      ],
      "url": "https://www.usenix.org/conference/usenixsecurity18/presentation/yun",
      "summary": "提出 QSYM，通过动态二进制翻译直接在本地执行中收集约束，去掉中间指令翻译和快照等开销，并放宽对求解的要求以配合模糊测试。",
      "whyItMatters": "它降低了混合执行的性能开销，使混合模糊测试在实际中更可用。"
    },
    {
      "id": "baldoni-2018",
      "year": 2018,
      "title": "A Survey of Symbolic Execution Techniques",
      "authors": "Roberto Baldoni, Emilio Coppa, Daniele Cono D'Elia, Camil Demetrescu, Irene Finocchi",
      "venue": "ACM Computing Surveys",
      "category": "符号执行与混合测试",
      "categoryKey": "symbolic",
      "tags": [
        "符号执行",
        "综述",
        "混合执行"
      ],
      "url": "https://doi.org/10.1145/3182657",
      "summary": "综述符号执行技术，包括经典符号执行、混合执行、路径选择策略、约束求解和状态合并等方面。",
      "whyItMatters": "它系统整理了符号执行的各类变体和工程问题，适合作为查阅索引。"
    },
    {
      "id": "demillo-1978",
      "year": 1978,
      "title": "Hints on Test Data Selection: Help for the Practicing Programmer",
      "authors": "R. A. DeMillo, R. J. Lipton, F. G. Sayward",
      "venue": "Computer",
      "category": "变异测试",
      "categoryKey": "mutation",
      "tags": [
        "变异测试",
        "耦合效应",
        "称职程序员假设"
      ],
      "url": "https://doi.org/10.1109/c-m.1978.218136",
      "summary": "提出变异测试的基本想法，对程序做小的改动生成变异体，如果测试能区分原程序和变异体，说明测试有发现这类错误的能力。",
      "whyItMatters": "变异测试由此提出，后来成为衡量测试套件发现缺陷能力的重要方法。"
    },
    {
      "id": "offutt-1996",
      "year": 1996,
      "title": "An Experimental Determination of Sufficient Mutant Operators",
      "authors": "A. Jefferson Offutt, Ammei Lee, Gregg Rothermel, Roland H. Untch, Christian Zapf",
      "venue": "ACM Transactions on Software Engineering and Methodology",
      "category": "变异测试",
      "categoryKey": "mutation",
      "tags": [
        "变异算子",
        "选择性变异",
        "成本"
      ],
      "url": "https://doi.org/10.1145/227607.227610",
      "summary": "通过实验寻找一组足够的变异算子，用较少的变异体达到接近全部变异算子的测试效果，从而降低变异测试成本。",
      "whyItMatters": "选择性变异是让变异测试在实践中可用的关键一步。"
    },
    {
      "id": "andrews-2005",
      "year": 2005,
      "title": "Is Mutation an Appropriate Tool for Testing Experiments?",
      "authors": "James H. Andrews, Lionel C. Briand, Yvan Labiche",
      "venue": "ICSE 2005",
      "category": "变异测试",
      "categoryKey": "mutation",
      "tags": [
        "变异体",
        "真实缺陷",
        "实验有效性"
      ],
      "award": "ICSE Most Influential Paper 2015",
      "url": "https://doi.org/10.1145/1062455.1062530",
      "summary": "比较变异体、人工植入缺陷和真实缺陷在评估测试方法时的表现，考察变异体能否代表真实缺陷。",
      "whyItMatters": "它为用变异体做测试实验提供了实证依据。"
    },
    {
      "id": "fraser-zeller-2010",
      "year": 2010,
      "title": "Mutation-Driven Generation of Unit Tests and Oracles",
      "authors": "Gordon Fraser, Andreas Zeller",
      "venue": "ISSTA 2010",
      "category": "变异测试",
      "categoryKey": "mutation",
      "tags": [
        "μTEST",
        "变异测试",
        "断言生成"
      ],
      "award": "ISSTA Impact Paper Award 2020",
      "url": "https://doi.org/10.1145/1831708.1831728",
      "summary": "提出 μTEST，以杀死变异体为目标生成单元测试，并挑选能区分原程序和变异体的断言，减少需要人工检查的断言数量。",
      "whyItMatters": "它把变异测试用于指导测试和断言的生成，而不只是评估测试。"
    },
    {
      "id": "jia-harman-2011",
      "year": 2011,
      "title": "An Analysis and Survey of the Development of Mutation Testing",
      "authors": "Yue Jia, Mark Harman",
      "venue": "IEEE Transactions on Software Engineering",
      "category": "变异测试",
      "categoryKey": "mutation",
      "tags": [
        "变异测试",
        "综述",
        "等价变异体"
      ],
      "url": "https://doi.org/10.1109/tse.2010.62",
      "summary": "梳理变异测试从提出到当时的发展，包括变异算子、降低成本的方法、等价变异体问题以及在不同语言和场景中的应用。",
      "whyItMatters": "这是了解变异测试研究全貌的常用综述。"
    },
    {
      "id": "just-2014-mutants",
      "year": 2014,
      "title": "Are Mutants a Valid Substitute for Real Faults in Software Testing?",
      "authors": "René Just, Darioush Jalali, Laura Inozemtseva, Michael D. Ernst, Reid Holmes, Gordon Fraser",
      "venue": "FSE 2014",
      "category": "变异测试",
      "categoryKey": "mutation",
      "tags": [
        "变异体",
        "真实缺陷",
        "Defects4J"
      ],
      "award": "FSE Test of Time Award 2024",
      "url": "https://doi.org/10.1145/2635868.2635929",
      "summary": "用 Defects4J 中的真实缺陷，检验变异得分与真实缺陷检测率之间的关系，并与覆盖率指标比较。",
      "whyItMatters": "它用真实缺陷数据支持变异得分作为测试有效性指标，是变异测试实证研究的重要依据。"
    },
    {
      "id": "petrovic-2018",
      "year": 2018,
      "title": "State of Mutation Testing at Google",
      "authors": "Goran Petrović, Marko Ivanković",
      "venue": "ICSE SEIP 2018",
      "category": "变异测试",
      "categoryKey": "mutation",
      "tags": [
        "变异测试",
        "Google",
        "代码评审"
      ],
      "url": "https://doi.org/10.1145/3183519.3183521",
      "summary": "介绍 Google 在代码评审流程中使用变异测试的做法，只对代码变更部分生成少量变异体，并把存活的变异体作为评审反馈展示给开发者。",
      "whyItMatters": "它说明通过限制范围和结合评审流程，变异测试可以在大型工业代码库中落地。"
    },
    {
      "id": "tip-2025",
      "year": 2025,
      "title": "LLMorpheus: Mutation Testing Using Large Language Models",
      "authors": "Frank Tip, Jonathan Bell, Max Schäfer",
      "venue": "IEEE Transactions on Software Engineering",
      "category": "变异测试",
      "categoryKey": "mutation",
      "tags": [
        "LLMorpheus",
        "大语言模型",
        "变异算子"
      ],
      "url": "https://doi.org/10.1109/tse.2025.3562025",
      "summary": "提出 LLMorpheus，让大语言模型在指定位置提出变异，生成传统变异算子难以产生的多样变异体，并在 JavaScript 项目上评估。",
      "whyItMatters": "它尝试用大语言模型扩展变异体的种类，补足固定变异算子的局限。"
    },
    {
      "id": "harman-2025-ach",
      "year": 2025,
      "title": "Mutation-Guided LLM-based Test Generation at Meta",
      "authors": "Mark Harman, Jillian Ritchey, Inna Harper, Shubho Sengupta, Ke Mao, Abhishek Gulati, Christopher Foster, Hervé Robert",
      "venue": "FSE 2025 Companion",
      "category": "变异测试",
      "categoryKey": "mutation",
      "tags": [
        "ACH",
        "大语言模型",
        "等价变异体",
        "Meta"
      ],
      "url": "https://doi.org/10.1145/3696630.3728544",
      "summary": "介绍 Meta 的 ACH 系统，针对特定关注点生成少量当前测试发现不了的变异体，再用大语言模型生成能杀死这些变异体的测试，并用大语言模型辅助判断等价变异体。",
      "whyItMatters": "它把变异测试从评估工具变成生成测试的目标，用于针对隐私等问题加固代码。"
    },
    {
      "id": "mckeeman-1998",
      "year": 1998,
      "title": "Differential Testing for Software",
      "authors": "William M. McKeeman",
      "venue": "Digital Technical Journal",
      "category": "差分测试与蜕变测试",
      "categoryKey": "differential-metamorphic",
      "tags": [
        "差分测试",
        "编译器",
        "测试预言"
      ],
      "url": "https://scholar.archive.org/fatcat/release/c555a21e-d303-436c-becd-fc25249f8ba5",
      "summary": "提出差分测试，把随机生成的输入交给多个可比的实现运行，结果不一致就说明至少有一个实现有问题。",
      "whyItMatters": "差分测试为缺少标准答案的程序提供了一种实用的预言，常用于编译器和虚拟机测试。"
    },
    {
      "id": "chen-1998",
      "year": 1998,
      "title": "Metamorphic Testing: A New Approach for Generating Next Test Cases",
      "authors": "T. Y. Chen, S. C. Cheung, S. M. Yiu",
      "venue": "Technical Report HKUST-CS98-01",
      "category": "差分测试与蜕变测试",
      "categoryKey": "differential-metamorphic",
      "tags": [
        "蜕变测试",
        "测试预言",
        "蜕变关系"
      ],
      "url": "https://arxiv.org/abs/2002.12543",
      "summary": "提出蜕变测试，利用程序多次执行之间应满足的关系来检查结果，例如输入按某种方式变换后输出应如何变化，从而在没有标准答案时也能发现错误。",
      "whyItMatters": "蜕变关系成为解决测试预言问题的一条主要思路，后来被用于数值程序、编译器和机器学习系统。"
    },
    {
      "id": "yang-2011",
      "year": 2011,
      "title": "Finding and Understanding Bugs in C Compilers",
      "authors": "Xuejun Yang, Yang Chen, Eric Eide, John Regehr",
      "venue": "PLDI 2011",
      "category": "差分测试与蜕变测试",
      "categoryKey": "differential-metamorphic",
      "tags": [
        "Csmith",
        "差分测试",
        "编译器测试"
      ],
      "url": "https://doi.org/10.1145/1993498.1993532",
      "summary": "提出 Csmith，随机生成没有未定义行为的 C 程序，交给不同编译器和优化级别编译运行，通过比较输出找出编译器错误。",
      "whyItMatters": "它在 GCC 和 LLVM 中找出了大量缺陷，成为编译器随机差分测试的代表工作。"
    },
    {
      "id": "le-2014",
      "year": 2014,
      "title": "Compiler Validation via Equivalence Modulo Inputs",
      "authors": "Vu Le, Mehrdad Afshari, Zhendong Su",
      "venue": "PLDI 2014",
      "category": "差分测试与蜕变测试",
      "categoryKey": "differential-metamorphic",
      "tags": [
        "EMI",
        "编译器测试",
        "蜕变测试"
      ],
      "url": "https://doi.org/10.1145/2594291.2594334",
      "summary": "提出等价模输入方法，对一个已有程序删改在给定输入下不会执行或没有影响的代码，得到在该输入下等价的程序，再检查编译结果是否一致。",
      "whyItMatters": "它不需要多个编译器互相比对，只用一个编译器就能发现优化相关的错误。"
    },
    {
      "id": "chen-2018",
      "year": 2018,
      "title": "Metamorphic Testing: A Review of Challenges and Opportunities",
      "authors": "Tsong Yueh Chen, Fei-Ching Kuo, Huai Liu, Pak-Lok Poon, Dave Towey, T. H. Tse, Zhi Quan Zhou",
      "venue": "ACM Computing Surveys",
      "category": "差分测试与蜕变测试",
      "categoryKey": "differential-metamorphic",
      "tags": [
        "蜕变测试",
        "综述",
        "测试预言"
      ],
      "url": "https://doi.org/10.1145/3143561",
      "summary": "回顾蜕变测试的发展，讨论蜕变关系识别、与其他测试技术结合等挑战，以及在调试、证明和机器学习等领域的应用。",
      "whyItMatters": "它由蜕变测试的早期提出者参与撰写，适合了解这一方向的问题和后续扩展。"
    },
    {
      "id": "tian-2018",
      "year": 2018,
      "title": "DeepTest: Automated Testing of Deep-Neural-Network-Driven Autonomous Cars",
      "authors": "Yuchi Tian, Kexin Pei, Suman Jana, Baishakhi Ray",
      "venue": "ICSE 2018",
      "category": "差分测试与蜕变测试",
      "categoryKey": "differential-metamorphic",
      "tags": [
        "DeepTest",
        "蜕变测试",
        "深度神经网络"
      ],
      "url": "https://doi.org/10.1145/3180155.3180220",
      "summary": "提出 DeepTest，对驾驶场景图像做雨、雾、亮度等变换，利用变换前后方向盘转角应保持一致的关系，检测自动驾驶模型的错误行为。",
      "whyItMatters": "它把蜕变测试用于深度神经网络，为缺少标准答案的模型测试提供了检查办法。"
    },
    {
      "id": "pham-2019",
      "year": 2019,
      "title": "CRADLE: Cross-Backend Validation to Detect and Localize Bugs in Deep Learning Libraries",
      "authors": "Hung Viet Pham, Thibaud Lutellier, Weizhen Qi, Lin Tan",
      "venue": "ICSE 2019",
      "category": "差分测试与蜕变测试",
      "categoryKey": "differential-metamorphic",
      "tags": [
        "CRADLE",
        "差分测试",
        "深度学习库"
      ],
      "url": "https://doi.org/10.1109/icse.2019.00107",
      "summary": "提出 CRADLE，把同一个深度学习模型放到 Keras 的不同后端上运行，比较输出差异来发现并定位底层库的缺陷。",
      "whyItMatters": "它把差分测试用于深度学习框架，处理了浮点误差带来的结果差异问题。"
    },
    {
      "id": "rigger-su-2020-tlp",
      "year": 2020,
      "title": "Finding Bugs in Database Systems via Query Partitioning",
      "authors": "Manuel Rigger, Zhendong Su",
      "venue": "OOPSLA 2020 (PACMPL)",
      "category": "差分测试与蜕变测试",
      "categoryKey": "differential-metamorphic",
      "tags": [
        "TLP",
        "蜕变测试",
        "数据库测试"
      ],
      "url": "https://doi.org/10.1145/3428279",
      "summary": "提出三元逻辑划分，把一个查询按某个谓词拆成条件为真、为假和为 NULL 的三个查询，三者结果合并后应与原查询一致，用这一点检查数据库是否返回错误结果。",
      "whyItMatters": "它不需要知道查询的正确结果，就能发现数据库中的逻辑错误。"
    },
    {
      "id": "rigger-su-2020-pqs",
      "year": 2020,
      "title": "Testing Database Engines via Pivoted Query Synthesis",
      "authors": "Manuel Rigger, Zhendong Su",
      "venue": "OSDI 2020",
      "category": "差分测试与蜕变测试",
      "categoryKey": "differential-metamorphic",
      "tags": [
        "PQS",
        "数据库测试",
        "测试预言"
      ],
      "url": "https://www.usenix.org/conference/osdi20/presentation/rigger",
      "summary": "提出 PQS，先随机选出一行数据作为基准行，再合成一个保证会取到这一行的查询，如果结果中没有这一行，就说明数据库有错误。",
      "whyItMatters": "它为单个查询构造了可判断的预期结果，能发现差分测试难以发现的错误结果问题。"
    },
    {
      "id": "rothermel-harrold-1994",
      "year": 1994,
      "title": "Selecting Tests and Identifying Test Coverage Requirements for Modified Software",
      "authors": "Gregg Rothermel, Mary Jean Harrold",
      "venue": "ISSTA 1994",
      "category": "回归测试、Flaky Test 与工业 CI",
      "categoryKey": "regression-ci",
      "tags": [
        "回归测试选择",
        "程序变更",
        "覆盖要求"
      ],
      "award": "ISSTA Retrospective Paper Award 2020",
      "url": "https://doi.org/10.1145/186258.187171",
      "summary": "提出根据程序修改前后的控制流图差异选择回归测试的方法，同时找出修改后需要补充覆盖的部分。",
      "whyItMatters": "它是回归测试选择研究的早期代表工作。"
    },
    {
      "id": "rothermel-harrold-1997",
      "year": 1997,
      "title": "A Safe, Efficient Regression Test Selection Technique",
      "authors": "Gregg Rothermel, Mary Jean Harrold",
      "venue": "ACM Transactions on Software Engineering and Methodology",
      "category": "回归测试、Flaky Test 与工业 CI",
      "categoryKey": "regression-ci",
      "tags": [
        "回归测试选择",
        "安全性",
        "控制流图"
      ],
      "url": "https://doi.org/10.1145/248233.248262",
      "summary": "提出基于控制流图的回归测试选择技术，在修改后的程序上只选出可能受影响的测试，并保证不会漏掉能暴露缺陷的测试。",
      "whyItMatters": "它给出了安全回归测试选择的经典算法，后续很多选择技术以它为基础。"
    },
    {
      "id": "rothermel-2001",
      "year": 2001,
      "title": "Prioritizing Test Cases for Regression Testing",
      "authors": "Gregg Rothermel, Roland H. Untch, Chengyun Chu, Mary Jean Harrold",
      "venue": "IEEE Transactions on Software Engineering",
      "category": "回归测试、Flaky Test 与工业 CI",
      "categoryKey": "regression-ci",
      "tags": [
        "测试用例优先级",
        "回归测试",
        "覆盖率"
      ],
      "url": "https://doi.org/10.1109/32.962562",
      "summary": "提出多种测试用例排序方法，例如按语句覆盖或分支覆盖排序，并实验比较它们让缺陷更早被发现的效果。",
      "whyItMatters": "测试用例优先级排序成为回归测试中的一个独立问题，在测试时间有限时尤其有用。"
    },
    {
      "id": "yoo-harman-2012",
      "year": 2012,
      "title": "Regression Testing Minimization, Selection and Prioritization: A Survey",
      "authors": "S. Yoo, M. Harman",
      "venue": "Software Testing, Verification and Reliability",
      "category": "回归测试、Flaky Test 与工业 CI",
      "categoryKey": "regression-ci",
      "tags": [
        "回归测试",
        "综述",
        "测试缩减"
      ],
      "url": "https://doi.org/10.1002/stvr.430",
      "summary": "综述回归测试中的三类技术，测试套件缩减、回归测试选择和测试用例优先级排序，比较它们的目标和适用条件。",
      "whyItMatters": "它把回归测试的三类优化问题放在一起梳理，是这一方向的常用综述。"
    },
    {
      "id": "luo-2014",
      "year": 2014,
      "title": "An Empirical Analysis of Flaky Tests",
      "authors": "Qingzhou Luo, Farah Hariri, Lamyaa Eloussi, Darko Marinov",
      "venue": "FSE 2014",
      "category": "回归测试、Flaky Test 与工业 CI",
      "categoryKey": "regression-ci",
      "tags": [
        "Flaky Test",
        "实证研究",
        "根因分析"
      ],
      "url": "https://doi.org/10.1145/2635868.2635920",
      "summary": "分析开源项目中修复 flaky test 的提交，归纳出异步等待、并发、测试顺序依赖等常见原因，以及常见的修复方式。",
      "whyItMatters": "它是较早系统研究 flaky test 成因的实证工作，为后续检测和修复研究提供了分类基础。"
    },
    {
      "id": "elbaum-2014",
      "year": 2014,
      "title": "Techniques for Improving Regression Testing in Continuous Integration Development Environments",
      "authors": "Sebastian Elbaum, Gregg Rothermel, John Penix",
      "venue": "FSE 2014",
      "category": "回归测试、Flaky Test 与工业 CI",
      "categoryKey": "regression-ci",
      "tags": [
        "持续集成",
        "回归测试选择",
        "Google"
      ],
      "url": "https://doi.org/10.1145/2635868.2635910",
      "summary": "结合 Google 持续集成环境的数据，研究在频繁提交的情况下如何选择和排序回归测试，并考虑测试执行成本和反馈延迟。",
      "whyItMatters": "它把回归测试研究放到持续集成的实际约束下，关注开发者多快能拿到结果。"
    },
    {
      "id": "memon-2017",
      "year": 2017,
      "title": "Taming Google-Scale Continuous Testing",
      "authors": "Atif Memon, Zebao Gao, Bao Nguyen, Sanjeev Dhanda, Eric Nickell, Rob Siemborski, John Micco",
      "venue": "ICSE SEIP 2017",
      "category": "回归测试、Flaky Test 与工业 CI",
      "categoryKey": "regression-ci",
      "tags": [
        "持续测试",
        "Google",
        "测试选择"
      ],
      "url": "https://doi.org/10.1109/icse-seip.2017.16",
      "summary": "介绍 Google 的持续测试基础设施，分析大规模测试执行数据，讨论如何只运行受变更影响的测试，以及 flaky test 对结果的影响。",
      "whyItMatters": "它给出了大型工业持续测试系统的规模数据和实际问题。"
    },
    {
      "id": "bell-2018",
      "year": 2018,
      "title": "DeFlaker: Automatically Detecting Flaky Tests",
      "authors": "Jonathan Bell, Owolabi Legunsen, Michael Hilton, Lamyaa Eloussi, Tifany Yung, Darko Marinov",
      "venue": "ICSE 2018",
      "category": "回归测试、Flaky Test 与工业 CI",
      "categoryKey": "regression-ci",
      "tags": [
        "DeFlaker",
        "Flaky Test",
        "覆盖率"
      ],
      "url": "https://doi.org/10.1145/3180155.3180164",
      "summary": "提出 DeFlaker，如果一个测试在最新版本失败，但它并没有执行到最新变更的代码，就判定它是 flaky test，不需要反复重跑。",
      "whyItMatters": "它用覆盖信息检测 flaky test，避免了重复运行带来的开销。"
    },
    {
      "id": "lam-2019-idflakies",
      "year": 2019,
      "title": "iDFlakies: A Framework for Detecting and Partially Classifying Flaky Tests",
      "authors": "Wing Lam, Reed Oei, August Shi, Darko Marinov, Tao Xie",
      "venue": "ICST 2019",
      "category": "回归测试、Flaky Test 与工业 CI",
      "categoryKey": "regression-ci",
      "tags": [
        "iDFlakies",
        "Flaky Test",
        "测试顺序依赖"
      ],
      "url": "https://doi.org/10.1109/icst.2019.00038",
      "summary": "提出 iDFlakies，通过以不同顺序重复运行测试来检测 flaky test，并区分顺序依赖型和其他类型。",
      "whyItMatters": "它提供了检测和分类 flaky test 的工具和数据集，后续研究常用它做评估。"
    },
    {
      "id": "machalica-2019",
      "year": 2019,
      "title": "Predictive Test Selection",
      "authors": "Mateusz Machalica, Alex Samylkin, Meredith Porth, Satish Chandra",
      "venue": "ICSE SEIP 2019",
      "category": "回归测试、Flaky Test 与工业 CI",
      "categoryKey": "regression-ci",
      "tags": [
        "预测式测试选择",
        "机器学习",
        "持续集成",
        "Meta"
      ],
      "url": "https://doi.org/10.1109/icse-seip.2019.00018",
      "summary": "介绍 Facebook 的预测式测试选择，用历史测试结果训练模型，对每次代码变更预测哪些测试可能失败，只运行这部分测试。",
      "whyItMatters": "它用机器学习做测试选择，在生产环境中降低了测试成本，同时保留了大部分失败信号。"
    },
    {
      "id": "clarke-1986",
      "year": 1986,
      "title": "Automatic Verification of Finite-State Concurrent Systems Using Temporal Logic Specifications",
      "authors": "E. M. Clarke, E. A. Emerson, A. P. Sistla",
      "venue": "ACM Transactions on Programming Languages and Systems",
      "category": "形式化验证与 AI/Agent 时代测试",
      "categoryKey": "formal-ai",
      "tags": [
        "模型检验",
        "时序逻辑",
        "并发系统"
      ],
      "url": "https://doi.org/10.1145/5397.5399",
      "summary": "提出用时序逻辑描述有限状态并发系统的性质，并通过遍历状态空间自动检查性质是否成立。",
      "whyItMatters": "模型检验由此成为验证并发系统的基本方法，可以找出测试难以覆盖的并发错误。"
    },
    {
      "id": "lamport-1994",
      "year": 1994,
      "title": "The Temporal Logic of Actions",
      "authors": "Leslie Lamport",
      "venue": "ACM Transactions on Programming Languages and Systems",
      "category": "形式化验证与 AI/Agent 时代测试",
      "categoryKey": "formal-ai",
      "tags": [
        "TLA",
        "时序逻辑",
        "规格说明"
      ],
      "url": "https://doi.org/10.1145/177492.177726",
      "summary": "提出动作时序逻辑 TLA，用状态和动作描述并发与分布式系统的行为，并支持逐步细化的规格说明。",
      "whyItMatters": "TLA 是后来 TLA+ 规格语言的逻辑基础，TLA+ 被用于检查分布式协议设计。"
    },
    {
      "id": "leroy-2009",
      "year": 2009,
      "title": "Formal Verification of a Realistic Compiler",
      "authors": "Xavier Leroy",
      "venue": "Communications of the ACM",
      "category": "形式化验证与 AI/Agent 时代测试",
      "categoryKey": "formal-ai",
      "tags": [
        "CompCert",
        "形式化验证",
        "编译器"
      ],
      "url": "https://doi.org/10.1145/1538788.1538814",
      "summary": "介绍 CompCert，一个用 Coq 证明了语义保持的 C 编译器，说明编译后的代码与源程序行为一致。",
      "whyItMatters": "它证明了经过形式化验证的编译器可以用于真实语言，也减少了编译器本身引入错误的可能。"
    },
    {
      "id": "newcombe-2015",
      "year": 2015,
      "title": "How Amazon Web Services Uses Formal Methods",
      "authors": "Chris Newcombe, Tim Rath, Fan Zhang, Bogdan Munteanu, Marc Brooker, Michael Deardeuff",
      "venue": "Communications of the ACM",
      "category": "形式化验证与 AI/Agent 时代测试",
      "categoryKey": "formal-ai",
      "tags": [
        "TLA+",
        "AWS",
        "分布式系统",
        "工业实践"
      ],
      "url": "https://doi.org/10.1145/2699417",
      "summary": "介绍 AWS 在 S3、DynamoDB 等系统的设计中使用 TLA+ 的经验，通过模型检验发现设计中的并发缺陷，并讨论工程师学习和使用的情况。",
      "whyItMatters": "它说明形式化规格和模型检验可以在工业分布式系统的设计阶段发挥作用。"
    },
    {
      "id": "ohearn-2020",
      "year": 2020,
      "title": "Incorrectness Logic",
      "authors": "Peter W. O'Hearn",
      "venue": "POPL 2020 (PACMPL)",
      "category": "形式化验证与 AI/Agent 时代测试",
      "categoryKey": "formal-ai",
      "tags": [
        "不正确性逻辑",
        "程序逻辑",
        "缺陷检测"
      ],
      "url": "https://doi.org/10.1145/3371078",
      "summary": "提出不正确性逻辑，与证明程序正确的 Hoare 逻辑相反，它用欠近似推理来证明某些错误确实可达。",
      "whyItMatters": "它为静态分析报告真实缺陷提供了逻辑基础，和以发现缺陷为目标的测试形成互补。"
    },
    {
      "id": "lemieux-2023",
      "year": 2023,
      "title": "CodaMosa: Escaping Coverage Plateaus in Test Generation with Pre-trained Large Language Models",
      "authors": "Caroline Lemieux, Jeevana Priya Inala, Shuvendu K. Lahiri, Siddhartha Sen",
      "venue": "ICSE 2023",
      "category": "形式化验证与 AI/Agent 时代测试",
      "categoryKey": "formal-ai",
      "tags": [
        "CodaMosa",
        "大语言模型",
        "搜索式测试"
      ],
      "url": "https://doi.org/10.1109/icse48619.2023.00085",
      "summary": "提出 CodaMosa，在搜索式测试生成覆盖率停滞时，让大语言模型根据目标函数生成示例测试，再用这些测试作为新的搜索起点。",
      "whyItMatters": "它把大语言模型和搜索式测试结合，用来越过单靠搜索难以突破的覆盖率平台。"
    },
    {
      "id": "schafer-2024",
      "year": 2024,
      "title": "An Empirical Evaluation of Using Large Language Models for Automated Unit Test Generation",
      "authors": "Max Schäfer, Sarah Nadi, Aryaz Eghbali, Frank Tip",
      "venue": "IEEE Transactions on Software Engineering",
      "category": "形式化验证与 AI/Agent 时代测试",
      "categoryKey": "formal-ai",
      "tags": [
        "大语言模型",
        "单元测试生成",
        "JavaScript",
        "实证研究"
      ],
      "url": "https://doi.org/10.1109/tse.2023.3334955",
      "summary": "评估大语言模型为 JavaScript 自动生成单元测试的效果，分析提示内容、API 调用和模型输出无效等问题对结果的影响。",
      "whyItMatters": "它较早系统地评估了大语言模型生成单元测试的能力和局限。"
    },
    {
      "id": "wang-2024",
      "year": 2024,
      "title": "Software Testing with Large Language Models: Survey, Landscape, and Vision",
      "authors": "Junjie Wang, Yuchao Huang, Chunyang Chen, Zhe Liu, Song Wang, Qing Wang",
      "venue": "IEEE Transactions on Software Engineering",
      "category": "形式化验证与 AI/Agent 时代测试",
      "categoryKey": "formal-ai",
      "tags": [
        "大语言模型",
        "综述",
        "测试生成"
      ],
      "url": "https://doi.org/10.1109/tse.2024.3368208",
      "summary": "综述大语言模型在软件测试中的应用，包括单元测试生成、测试预言、系统测试等任务，并讨论常用模型和评估方式。",
      "whyItMatters": "它整理了大语言模型用于测试的主要任务和问题，适合了解这一方向的整体情况。"
    },
    {
      "id": "alshahwan-2024",
      "year": 2024,
      "title": "Automated Unit Test Improvement using Large Language Models at Meta",
      "authors": "Nadia Alshahwan, Jubin Chheda, Anastasia Finogenova, Beliz Gokkaya, Mark Harman, Inna Harper, Alexandru Marginean, Shubho Sengupta, Eddy Wang",
      "venue": "FSE 2024 Companion",
      "category": "形式化验证与 AI/Agent 时代测试",
      "categoryKey": "formal-ai",
      "tags": [
        "TestGen-LLM",
        "大语言模型",
        "Meta",
        "测试改进"
      ],
      "url": "https://doi.org/10.1145/3663529.3663839",
      "summary": "介绍 Meta 的 TestGen-LLM，用大语言模型改进已有的人工编写测试，并过滤掉不能构建、不能稳定通过或没有提高覆盖率的生成结果。",
      "whyItMatters": "它用自动过滤保证生成的测试确实比原来更好，并报告了在 Instagram 和 Facebook 测试活动中的落地情况。"
    },
    {
      "id": "harman-2025-harden",
      "year": 2025,
      "title": "Harden and Catch for Just-in-Time Assured LLM-Based Software Testing: Open Research Challenges",
      "authors": "Mark Harman, Peter O'Hearn, Shubho Sengupta",
      "venue": "FSE 2025 Companion",
      "category": "形式化验证与 AI/Agent 时代测试",
      "categoryKey": "formal-ai",
      "tags": [
        "JiTTest",
        "加固测试",
        "捕获测试",
        "大语言模型"
      ],
      "url": "https://doi.org/10.1145/3696630.3734199",
      "summary": "区分加固测试和捕获测试，前者用于防止将来的回归，后者用于发现当前变更引入的缺陷，并提出即时生成捕获测试的 JiTTest 问题。",
      "whyItMatters": "它把测试生成的目标从事后补充回归测试，转向在代码变更合入前发现新缺陷。"
    },
    {
      "id": "becker-2026",
      "year": 2026,
      "title": "Just-in-Time Catching Test Generation at Meta",
      "authors": "Matthew Becker, Yifei Chen, Nicholas Cochran, Pouyan Ghasemi, Abhishek Gulati, Mark Harman, Zachary Haluza, Mehrdad Honarkhah, Herve Robert, Jiacheng Liu, Weini Liu, Sreeja Thummala, Xiaoning Yang, Rui Xin, Sophie Zeng",
      "venue": "FSE 2026 Companion",
      "category": "形式化验证与 AI/Agent 时代测试",
      "categoryKey": "formal-ai",
      "tags": [
        "JiTTest",
        "捕获测试",
        "Meta",
        "误报过滤"
      ],
      "url": "https://doi.org/10.1145/3803437.3805202",
      "summary": "报告 Meta 即时生成捕获测试的部署经验，针对代码变更生成应当失败的测试，并用规则和大语言模型评估器过滤误报，减少人工审查量。",
      "whyItMatters": "它给出了在大型代码库中把即时捕获测试用于变更审查的实际数据和问题。"
    },
    {
      "id": "long-2026",
      "year": 2026,
      "title": "LogicHunter: Testing LLM Agent Frameworks with an Agentic Oracle",
      "authors": "Minghui Long, Yanjie Zhao, Haoyu Wang",
      "venue": "ISSTA 2026 (PACMSE)",
      "category": "形式化验证与 AI/Agent 时代测试",
      "categoryKey": "formal-ai",
      "tags": [
        "LogicHunter",
        "Agent 框架",
        "Agentic Oracle",
        "模糊测试"
      ],
      "url": "https://doi.org/10.1145/3832142",
      "summary": "提出 LogicHunter，结合类型约束和真实项目中的用法生成合法但语义极端的输入，测试 LangChain 等 Agent 框架，并让一个能查文档、看源码、检查运行状态的 Agent 判断结果是否有错。",
      "whyItMatters": "它针对 Agent 框架缺陷常常表现为普通异常或静默错误的问题，用 Agent 充当测试预言。"
    },
    {
      "id": "harman-2026-proof",
      "year": 2026,
      "title": "How Software Will Get So Reliable With Proof",
      "authors": "Mark Harman, Sacha-Élie Ayoun, Maya Bechler-Speicher, Pascal Kesseli, Ákos Hajdu, David Pichardie, Azalea Raad, Robert Rusch, Opale Sjöstedt, Martin Trojer, Zheng Zhao, Peter O'Hearn",
      "venue": "arXiv 2026",
      "category": "形式化验证与 AI/Agent 时代测试",
      "categoryKey": "formal-ai",
      "tags": [
        "形式化证明",
        "测试",
        "可靠性"
      ],
      "url": "https://arxiv.org/abs/2612.32531",
      "summary": "讨论程序证明逐渐普及后测试的角色，用可靠性和完备性的说法对应缺陷检测的精度和召回，指出证明覆盖不到的几类语义缺口仍需要测试。",
      "whyItMatters": "它讨论了证明和测试如何互补，说明即使有形式化证明，测试仍然不可缺少。"
    }
  ]
};
