(function () {
  var LAYERS = [
    {
      id: "access",
      idx: "1",
      title: "应用接入",
      sub: "SDK、Sandbox API、业务入口",
      duty: "把创建环境、执行命令、读写文件、连接终端和查询状态，收成 Agent 或上层服务能调用的接口。",
      up: "面向业务应用、Agent 产品和运维入口。",
      down: "把生命周期请求交给控制面，把执行请求按实例标识路由到对应沙箱。",
      not: "不直接创建虚拟机或容器，也不在这一层解释客户机里的系统调用。"
    },
    {
      id: "infer",
      idx: "2",
      title: "模型推理",
      sub: "Model Inference",
      duty: "把输入上下文转成模型输出，包括文本、工具调用意图和下一步动作建议。",
      up: "接收 Harness 整理好的上下文、工具描述和历史观察。",
      down: "只返回模型结果。真正改文件、起进程、开端口，要等 Harness 把动作交给 Sandbox。",
      not: "不持有工作区，也不负责隔离不可信代码。"
    },
    {
      id: "harness",
      idx: "3",
      title: "Agent Harness",
      sub: "循环、上下文、工具调度",
      duty: "组织模型调用、任务循环、上下文管理和工具调度。它决定何时创建沙箱、何时执行命令、何时把输出写回上下文。",
      up: "对接应用会话和模型推理。",
      down: "通过 Sandbox SDK / API 申请执行环境，并提交命令、文件和终端请求。",
      not: "Harness 本身不是隔离边界。不可信代码是否碰到宿主机，取决于它把执行放到哪一层。"
    },
    {
      id: "sandbox",
      idx: "4",
      title: "Agent Sandbox",
      sub: "控制面、实例、Guest Agent、工作区",
      duty: "为任务、会话或 Agent 实例提供可编程计算环境。控制面管调度、模板、配额和预热池；Guest Agent 管沙箱内的进程、文件和终端。",
      up: "向 Harness 暴露生命周期接口和执行接口。",
      down: "调用节点运行时创建隔离环境，并准备磁盘、网络和客户机内执行服务。",
      not: "Sandbox 产品不等于某一种运行时。同一套执行接口下面，可以是原生进程、容器、gVisor 或 MicroVM。"
    },
    {
      id: "runtime",
      idx: "5",
      title: "隔离运行时与基础资源",
      sub: "内核 / VMM、存储、网络",
      duty: "落实真正的隔离单位：受限进程、容器，或带独立 Guest Kernel 的虚拟机。同时提供镜像、快照、工作区和网络策略。",
      up: "接受节点编排服务的创建、挂载、暂停和释放请求。",
      down: "使用宿主机 CPU、内存、磁盘和网卡。MicroVM 路径上还会经过 KVM、VirtIO 和 Jailer。",
      not: "运行时只提供计算隔离。文件属于哪个会话、释放后如何保存，仍由平台存储和状态管理负责。"
    }
  ];

  var TOPO = {
    call: {
      title: "Agent Call Sandbox",
      note: "Harness 留在沙箱外，把 Sandbox 当成远程工具执行环境。模型循环和不可信执行分属两个生命周期。",
      nodes: [
        { title: "Agent Harness", sub: "循环、上下文、工具调度，运行在沙箱外", hot: true },
        { title: "Sandbox API", sub: "按实例标识路由命令、文件和终端请求", hot: false },
        { title: "Sandbox 实例", sub: "Guest Agent + 工作区 + 隔离运行时", hot: true }
      ],
      cols: "cols-3",
      metrics: [
        { k: "延迟", v: "每次工具调用多一跳远程执行。流式输出能缩短等待，但跨进程边界还在。" },
        { k: "爆炸半径", v: "Harness 与不可信代码分开。沙箱失陷时，编排进程和会话上下文不一定一起丢掉。" },
        { k: "状态位置", v: "工作区、后台进程留在沙箱内；对话上下文和工具决策留在 Harness。" },
        { k: "典型场景", v: "通用任务 Agent、一次会话并行多个沙箱、Harness 需要独立扩缩。" }
      ]
    },
    in: {
      title: "Agent In Sandbox",
      note: "完整 Agent 实例进入沙箱。Harness、工具进程和工作区共享同一生命周期。外部管理面仍可通过 Guest Agent 观察和控制实例。",
      nodes: [
        { title: "外部控制面", sub: "仍负责创建、暂停、恢复和销毁", hot: false },
        { title: "Sandbox 内部", sub: "Harness + 本地工具 + 工作区同处一个隔离环境", hot: true }
      ],
      cols: "cols-2",
      metrics: [
        { k: "延迟", v: "一部分工具可以直接走本地系统调用，少一次远程命令往返。" },
        { k: "爆炸半径", v: "Harness 与执行环境同生共死。沙箱被攻破时，Agent 进程也在同一边界内。" },
        { k: "状态位置", v: "进程、文件、终端和部分 Agent 状态更集中，暂停恢复时要一起考虑。" },
        { k: "典型场景", v: "需要长时间驻留、频繁本地操作的 Coding Agent 或完整计算机操作任务。" }
      ]
    }
  };

  var RUNTIMES = {
    native: {
      title: "OS 原生",
      layers: [
        { title: "命令 / Agent 进程", sub: "bubblewrap、Landlock、seccomp；macOS 上常见 Seatbelt", bound: false },
        { title: "宿主机内核", sub: "系统调用仍由同一内核处理", bound: true },
        { title: "宿主机资源", sub: "复用本机目录、工具链和网络代理", bound: false }
      ],
      facts: [
        { k: "信任边界 / 攻击面", v: "边界落在进程权限、挂载视图和网络代理。正常运行仍要把一批系统调用开放给应用，内核缺陷会直接碰到宿主机。" },
        { k: "内核", v: "共享宿主机内核。没有独立 Guest Kernel。" },
        { k: "系统调用路径", v: "应用 → 宿主机内核。seccomp 在入口过滤调用号和参数，LSM / Landlock / Seatbelt 再检查具体资源。" },
        { k: "冷启动", v: "不必准备完整容器或虚拟机，环境准备开销最低。适合本机已有工具链的命令执行。" },
        { k: "内存开销", v: "接近普通受限进程，没有 Guest 内核和 VMM 的固定成本。" },
        { k: "多租户 / 存储", v: "更适合本地 Coding Agent 和已有操作系统上的权限管理。跨租户不可信代码通常不够。" }
      ]
    },
    runc: {
      title: "runc 标准容器",
      layers: [
        { title: "容器进程", sub: "镜像 RootFS + 应用", bound: false },
        { title: "Namespace / cgroups / seccomp", sub: "视图隔离、额度限制、调用过滤", bound: true },
        { title: "宿主机内核", sub: "所有容器共享同一内核", bound: true },
        { title: "宿主机资源", sub: "containerd / shim 管生命周期，内核持续实施隔离", bound: false }
      ],
      facts: [
        { k: "信任边界 / 攻击面", v: "Namespace 划分可见资源，cgroups 限制用量，Capabilities 和 seccomp 收权。隔离效果取决于宿主机内核、运行时配置和工作负载权限。" },
        { k: "内核", v: "共享宿主机内核。容器里的解释器和动态库可以不同，系统调用仍由同一内核处理。" },
        { k: "系统调用路径", v: "应用 → 宿主机内核。kubelet 经 CRI 到 containerd，再由 runc 落实 Namespace、cgroups 和安全限制。" },
        { k: "冷启动", v: "容器生态成熟，镜像复用方便，执行环境开销通常低于用户态内核和虚拟机。" },
        { k: "内存开销", v: "主要是容器进程和页缓存，没有额外 Guest 内核。" },
        { k: "多租户 / 存储", v: "适合已有容器基础设施的内部任务。两个沙箱即使目录视图独立，仍可能挂到同一份可写存储。" }
      ]
    },
    gvisor: {
      title: "gVisor",
      layers: [
        { title: "应用进程", sub: "看到的是 Sentry 提供的 Linux 接口", bound: false },
        { title: "Sentry 用户态内核", sub: "处理大部分系统调用，维护进程、内存、文件系统和网络抽象", bound: true },
        { title: "Gofer / 受限宿主机接口", sub: "文件访问经 Gofer；需要真实资源时才向宿主机申请", bound: true },
        { title: "宿主机内核", sub: "Sentry 自身仍是宿主机进程，可再套 Namespace 和 seccomp", bound: false }
      ],
      facts: [
        { k: "信任边界 / 攻击面", v: "应用系统调用先进入 Sentry，不再直接面对完整宿主机内核接口。Sentry 和 Gofer 成为新的关键实现面。" },
        { k: "内核", v: "应用侧由用户态应用内核处理。宿主机内核仍在，但不直接承接应用的大部分系统调用。" },
        { k: "系统调用路径", v: "应用 → Sentry。Platform 可用 systrap 或 KVM 截获执行；即便走 KVM，系统调用仍由 Sentry 处理，而不是 Guest Kernel。" },
        { k: "冷启动", v: "保留 OCI 运行时入口，可接入现有容器调度。启动和运行成本高于 runc，通常低于完整虚拟机。" },
        { k: "内存开销", v: "每个沙箱多一个 Sentry，以及可能的 Gofer。Directfs 可减少部分跨进程文件开销。" },
        { k: "多租户 / 存储", v: "适合需要比普通容器更强隔离、又想留在容器体系里的工作负载。特殊内核接口和 syscall 密集任务要单独验证兼容性与 I/O。" }
      ]
    },
    microvm: {
      title: "MicroVM",
      layers: [
        { title: "Guest 应用", sub: "系统调用由 Guest Kernel 处理", bound: false },
        { title: "Guest Kernel + VirtIO", sub: "独立内核、虚拟磁盘、虚拟网卡、vsock", bound: true },
        { title: "Firecracker / Kata VMM + KVM", sub: "vCPU 线程执行客户机代码，设备请求可能触发 VM Exit", bound: true },
        { title: "Jailer 约束下的宿主机", sub: "非特权 UID、独立挂载视图、seccomp 过滤 VMM 进程", bound: true }
      ],
      facts: [
        { k: "信任边界 / 攻击面", v: "第一道边界是硬件虚拟化：客户机碰不到宿主机内核的完整接口。第二道边界是 Jailer 和 seccomp，用来限制 VMM 进程在设备实现出问题时能碰到什么。" },
        { k: "内核", v: "每台 MicroVM 有独立 Guest Kernel。Kata 通常一台虚拟机对应一个 Pod，Pod 内容器仍共享该 Guest Kernel。" },
        { k: "系统调用路径", v: "普通系统调用在客户机内完成。访问虚拟设备时，KVM 可能 VM Exit；能在宿主机内核处理的由 KVM 直接恢复，需要用户态模拟的才回到 VMM。VirtIO 用共享内存队列和 ioeventfd 减少这类切换。Jailer 在启动 Firecracker 前完成 cgroups、命名空间和权限收缩。" },
        { k: "冷启动", v: "Firecracker 直接加载内核、精简设备模型，比通用虚拟机轻。平台交付时间还取决于 RootFS、网络、Guest Agent 就绪检查；Warm Pool 和快照恢复会改变这条路径。" },
        { k: "内存开销", v: "要同时看虚拟机配置内存、实际占用物理页，以及 VMM 进程自身开销。按需分配时，配置 512 MiB 不等于立刻占满 512 MiB。" },
        { k: "多租户 / 存储", v: "适合来源不确定的代码和跨租户任务。独立内核解决不了共享可写存储：两台虚拟机挂同一份数据，仍然能互相影响。" }
      ]
    }
  };

  var STEPS = [
    {
      id: "harness",
      title: "Harness 发出工具调用",
      sub: "命令、文件或终端请求",
      detail: "模型决定要跑一段脚本、读一个产物或打开终端后，Harness 通过 Sandbox 接口提交请求。对 Agent 来说，这一层屏蔽了底下是容器、gVisor 还是 MicroVM。"
    },
    {
      id: "route",
      title: "平台按实例路由",
      sub: "生命周期与执行分流",
      detail: "创建、暂停、恢复、销毁走控制面。已经运行的实例，其命令和文件请求按 sandbox 标识找到计算节点，再转到 Guest Agent。E2B 的公开路径里，这类执行请求经 client-proxy 和节点代理到达 envd。"
    },
    {
      id: "guest",
      title: "Guest Agent 接手",
      sub: "常驻执行服务",
      detail: "Guest Agent 是沙箱内的常驻进程。MicroVM 里它通常随 Guest 启动；容器里它可以打进镜像，或由节点运行时注入。它把远程请求翻译成进程、PTY 和文件系统操作。"
    },
    {
      id: "os",
      title: "落到进程 / PTY / 文件",
      sub: "fork、execve、pipe、PTY、文件系统",
      detail: "启动程序时配置 cwd、环境变量和 UID/GID。普通命令用 Pipe 接 stdin/stdout/stderr；交互程序分配 PTY。文件接口与任务进程看到的是同一工作区，后续步骤可以继续读这些产物。"
    },
    {
      id: "stream",
      title: "流式结果回到 Harness",
      sub: "启动、输出、退出事件",
      detail: "执行服务需要及时读走 Pipe，否则缓冲区写满会和 wait 互相卡住。长任务适合流式返回日志。请求超时和进程超时是两件事：连接断开后，原进程可能还在，应优先用原句柄查询，而不是直接重提同一条命令。"
    }
  ];

  var GUEST = {
    proc: {
      title: "进程启动与流式 stdout / stderr",
      body: [
        "Guest Agent 收到执行请求后，通常先 fork 或 clone，再在子进程里 execve。调用方可以给出明确的可执行文件和参数，也可以提交带重定向、管道和变量展开的 Shell 字符串。",
        "进程启动后，服务要记下句柄、状态和输入输出端点。PID 会受 Namespace 限制，退出后还可能复用，所以对外更稳妥的是独立执行编号。",
        "stdout 和 stderr 经 Pipe 读出后封装成远程消息。一次输出事件不一定对应程序的一次 write，调用方要按消息类型和顺序拼接。"
      ]
    },
    fgbg: {
      title: "前台执行与后台执行",
      body: [
        "这里的前台、后台，指的是调用方是否等待进程结束，和终端里的前台进程组不是同一层概念。",
        "前台执行会等到退出码。后台执行在进程起来后就返回句柄，后续再查状态、取日志、写输入或终止。Web 服务和长时间构建通常走后台。",
        "后台任务的输出连接结束，不等于进程结束。取消时如果只杀掉最外层 Shell，子进程可能还在，所以常用独立进程组或 cgroups 覆盖整组任务进程。"
      ]
    },
    pty: {
      title: "PTY 与 Pipe",
      body: [
        "Pipe 适合普通命令，能分开采集 stdout 和 stderr。它没有窗口尺寸、作业控制和终端按键语义。",
        "PTY 是一对 Master / Slave。交互式 Shell 的标准流接到 Slave，Guest Agent 持有 Master。远程侧通常再用 WebSocket 把按键和输出接起来。",
        "Ctrl+C 在默认 termios 下会变成发给前台进程组的 SIGINT；窗口变化会发 SIGWINCH。接到同一 Slave 的 stdout 和 stderr 会合成一条终端字节流。"
      ]
    },
    shell: {
      title: "有状态 Shell 会话",
      body: [
        "如果每次命令都新起一个 Shell，上一次 cd 和 export 不会自动带到下一次。会话机制要在多次执行之间保住工作目录和环境变量。",
        "一种做法是复用同一个长期 Shell，把命令依次写入 stdin，并用完成标记识别一次命令的结束。同一会话通常要串行处理，避免输入互相干扰。",
        "另一种做法是由执行服务保存 cwd 和环境变量，每次仍启动新 Shell，再把状态恢复回去。OpenSandbox 公开实现走的是这条路：能延续目录和环境变量，但上一轮进程里的普通变量和函数不会自然留下。Code Interpreter 则要把状态留在解释器进程内存里。"
      ]
    },
    file: {
      title: "文件读写、路径与监听",
      body: [
        "Harness 在沙箱外时，通常不能直接打开沙箱里的文件。上传、下载、目录管理和属性查询由 Guest Agent 的文件接口完成，任务进程再按同一工作区路径访问。",
        "远程路径限制挡不住任务进程自己的系统调用。真正的访问范围还要靠运行身份、文件系统权限和底层隔离一起收。",
        "大文件适合流式读写。需要完整替换时，可先写临时文件再原子重命名。inotify 能报告创建、修改、移动和删除，但事件本身不携带文件内容。"
      ]
    }
  };

  var IMPLS = {
    e2b: {
      title: "E2B envd",
      note: "生命周期和执行面分开。Control Plane 与节点 Orchestrator 管 Firecracker 虚拟机；Guest 里的 envd 管进程和文件。",
      cols: "cols-3",
      nodes: [
        { title: "Control Plane / Orchestrator", sub: "创建、暂停、恢复、销毁 MicroVM", hot: false },
        { title: "client-proxy → 节点代理", sub: "按沙箱标识把执行请求送到 Guest", hot: false },
        { title: "envd", sub: "Go 实现，通常由 systemd 拉起；公开默认端口 49983", hot: true }
      ],
      points: [
        "Process Service 走 Connect RPC，覆盖启动、流式输出、后台执行、信号和 PTY。",
        "Filesystem Service 提供目录、属性和变化监听；上传下载走 HTTP。",
        "另有 /init 和 Health Check，供节点侧做实例初始化和存活检查。"
      ]
    },
    opensandbox: {
      title: "OpenSandbox execd",
      note: "开放协议、可扩展后端。生命周期服务在外部创建容器或其他隔离环境，execd 在沙箱内执行命令和文件操作。公开默认端口 44772。",
      cols: "cols-2",
      nodes: [
        { title: "生命周期服务 + Runtime", sub: "可把 execd 注入容器，或预置进虚拟机镜像", hot: false },
        { title: "execd", sub: "按执行对象拆接口，而不是只围着单一进程服务转", hot: true }
      ],
      points: [
        "/command 管普通命令的前台和后台；/session 维护多次命令共享的 cwd 和环境变量。",
        "/code 借助 Jupyter 内核做有状态代码执行；/pty 建立交互式终端。",
        "前台命令和代码执行用 SSE 回流式结果，终端走 WebSocket。Health Check 与 Readiness Check 分开。"
      ]
    },
    cube: {
      title: "CubeSandbox cube-agent + envd",
      note: "MicroVM 里再跑容器。容器管理和面向 Agent 的任务执行拆成两个组件。",
      cols: "cols-3",
      nodes: [
        { title: "CubeShim", sub: "宿主机经 vsock 和 ttRPC 管理 Guest", hot: false },
        { title: "cube-agent", sub: "源自 Kata 的 Guest 管理组件，以 PID 1 运行", hot: true },
        { title: "任务容器中的 envd", sub: "命令、终端、文件；可复用 E2B 开源 envd 以兼容其 SDK", hot: true }
      ],
      points: [
        "cube-agent 负责虚拟机内部的容器和进程管理。",
        "envd 运行在任务容器内部，承接 Agent 侧执行请求。",
        "CubeProxy 把执行请求转到容器中的 envd。这样换虚拟化实现时，仍可复用已有执行服务和协议。"
      ]
    }
  };

  var LIFE = [
    {
      id: "template",
      title: "Template",
      sub: "预置环境",
      detail: "把内核、RootFS、解释器、依赖和 Guest Agent 提前做进模板。同一模板可以拉起多个实例，但身份、凭证、工作区和环境变量仍要按实例初始化。"
    },
    {
      id: "warm",
      title: "Warm Pool",
      sub: "预热实例",
      detail: "Guest Kernel 和 Guest Agent 可以在用户申请之前就起来。实例分配出去之后，再做会话级初始化。Health Check 看服务是否活着，Readiness Check 看它是否已经能接任务。"
    },
    {
      id: "run",
      title: "Running",
      sub: "占用计算",
      detail: "实例处于可执行状态。Harness 提交命令、读写文件、连接终端。后台进程和中间文件会成为后续工具调用的输入。"
    },
    {
      id: "pause",
      title: "Pause",
      sub: "内存 / 磁盘快照",
      detail: "会话还要保留，但计算可以先释放。Pause 配合内存快照或磁盘快照，把工作区和运行状态从当前节点占用里拆出来。E2B 材料里写到的快照恢复和 CoW，服务的就是这条路径。"
    },
    {
      id: "resume",
      title: "Resume",
      sub: "恢复会话",
      detail: "从快照或预热实例恢复后，还要重新接上工作区、网络和 Guest Agent。多轮对话产生较多交付文件时，恢复耗时会变得敏感，平台需要按完整就绪时间测量，而不是只看 VMM 启动。"
    },
    {
      id: "destroy",
      title: "Destroy",
      sub: "回收实例",
      detail: "任务结束或超时后销毁实例，释放计算。工作区文件能否留下，取决于持久化卷、快照和平台的状态保存策略，而不是销毁动作本身。"
    }
  ];

  var PRODUCTS = [
    { name: "E2B", tech: "Firecracker、KVM", feat: "快照恢复、CoW、envd", role: "通用 Agent 执行环境", tags: ["microvm"] },
    { name: "Daytona v2", tech: "Linux MicroVM", feat: "开发环境、Git、终端、快照", role: "Coding Agent、通用 Agent", tags: ["microvm"] },
    { name: "Modal", tech: "gVisor、KVM MicroVM", feat: "CPU/GPU 计算、并行执行", role: "AI 计算、Agent、RL", tags: ["microvm", "gvisor"] },
    { name: "OpenSandbox", tech: "Docker、K8s、可扩展后端", feat: "开放协议、execd、多运行时", role: "企业自建 Sandbox", tags: ["container"] },
    { name: "Vercel Sandbox", tech: "Firecracker", feat: "代码执行、应用构建", role: "Web 开发与 Agent", tags: ["microvm"] },
    { name: "Cloudflare Sandbox", tech: "VM 隔离容器、Dynamic Workers", feat: "边缘计算、网络集成", role: "边缘 Agent 执行", tags: ["microvm"] },
    { name: "Docker Sandboxes", tech: "MicroVM、Docker Engine", feat: "本地工作区、容器构建", role: "Coding Agent", tags: ["microvm"] },
    { name: "Kubernetes Agent Sandbox", tech: "可配置容器运行时", feat: "CRD、Controller、Warm Pool", role: "K8s 原生资源编排", tags: ["orch", "container"] },
    { name: "阿里云 Agent Sandbox", tech: "MicroVM、K8s", feat: "弹性伸缩、休眠唤醒", role: "企业级 Agent 基础设施", tags: ["microvm", "orch"] },
    { name: "CubeSandbox", tech: "MicroVM 内运行容器", feat: "cube-agent + envd，可复用 E2B 执行接口", role: "代码沙箱示例中的双组件执行面", tags: ["microvm"] }
  ];

  function $(id) { return document.getElementById(id); }

  function setSelected(nodes, attr, value) {
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].setAttribute("aria-selected", nodes[i].getAttribute(attr) === value ? "true" : "false");
    }
  }

  function renderStack(activeId) {
    var root = $("infra-stack");
    var html = "";
    for (var i = 0; i < LAYERS.length; i++) {
      var layer = LAYERS[i];
      html += '<button class="stack-layer' + (layer.id === activeId ? " is-on" : "") + '" type="button" role="option" aria-selected="' + (layer.id === activeId ? "true" : "false") + '" data-layer="' + layer.id + '">';
      html += '<span class="idx">' + layer.idx + "</span><strong>" + layer.title + "</strong>";
      html += '<span class="sub">' + layer.sub + "</span></button>";
    }
    root.innerHTML = html;
    var layer = LAYERS.filter(function (item) { return item.id === activeId; })[0] || LAYERS[3];
    $("stack-drill").innerHTML =
      "<h4>" + layer.title + "</h4>" +
      "<p>" + layer.duty + "</p>" +
      '<dl class="kv-list">' +
      "<div><dt>向上接口</dt><dd>" + layer.up + "</dd></div>" +
      "<div><dt>向下接口</dt><dd>" + layer.down + "</dd></div>" +
      "<div><dt>边界之外</dt><dd>" + layer.not + "</dd></div>" +
      "</dl>";
  }

  function renderTopo(mode) {
    var data = TOPO[mode] || TOPO.call;
    var html = '<div class="topo-flow ' + data.cols + '">';
    for (var i = 0; i < data.nodes.length; i++) {
      var node = data.nodes[i];
      html += '<div class="topo-node' + (node.hot ? " is-hot" : "") + '"><strong>' + node.title + "</strong><span>" + node.sub + "</span></div>";
    }
    html += "</div><p class=\"topo-note\"><strong>" + data.title + "。</strong> " + data.note + "</p>";
    $("topo-stage").innerHTML = html;
    var metrics = "";
    for (var j = 0; j < data.metrics.length; j++) {
      metrics += '<div class="metric"><dt>' + data.metrics[j].k + "</dt><dd>" + data.metrics[j].v + "</dd></div>";
    }
    $("topo-metrics").innerHTML = metrics;
  }

  function renderRuntime(id) {
    var data = RUNTIMES[id] || RUNTIMES.native;
    var html = "";
    for (var i = 0; i < data.layers.length; i++) {
      var layer = data.layers[i];
      html += '<div class="iso-layer' + (layer.bound ? " is-bound" : "") + '"><strong>' + layer.title + "</strong><span>" + layer.sub + "</span>";
      html += '<span class="tag">' + (layer.bound ? "信任边界" : "边界内侧或外侧") + "</span></div>";
      if (i < data.layers.length - 1) html += '<div class="iso-arrow" aria-hidden="true">↓</div>';
    }
    $("iso-diagram").innerHTML = html;
    var facts = "<h4>" + data.title + "</h4><dl class=\"kv-list\">";
    for (var j = 0; j < data.facts.length; j++) {
      facts += "<div><dt>" + data.facts[j].k + "</dt><dd>" + data.facts[j].v + "</dd></div>";
    }
    facts += "</dl>";
    $("iso-drill").innerHTML = facts;
  }

  var execIndex = 0;

  function renderExec() {
    var steps = $("exec-steps");
    var html = "";
    for (var i = 0; i < STEPS.length; i++) {
      html += '<button class="chip" type="button" role="tab" data-step="' + i + '" aria-selected="' + (i === execIndex ? "true" : "false") + '">' + (i + 1) + " " + STEPS[i].title + "</button>";
    }
    steps.innerHTML = html;
    var pipe = "";
    for (var j = 0; j < STEPS.length; j++) {
      pipe += '<button class="pipe-node' + (j === execIndex ? " is-on" : "") + '" type="button" data-step="' + j + '"><strong>' + STEPS[j].title + "</strong><span>" + STEPS[j].sub + "</span></button>";
    }
    $("exec-pipe").innerHTML = pipe;
    var step = STEPS[execIndex];
    $("exec-drill").innerHTML = "<h4>" + step.title + "</h4><p>" + step.detail + "</p>";
    $("exec-prev").disabled = execIndex === 0;
    $("exec-next").disabled = execIndex === STEPS.length - 1;
  }

  function renderGuest(id) {
    var data = GUEST[id] || GUEST.proc;
    var html = "<h4>" + data.title + "</h4>";
    for (var i = 0; i < data.body.length; i++) html += "<p>" + data.body[i] + "</p>";
    $("guest-drill").innerHTML = html;
  }

  function renderImpl(id) {
    var data = IMPLS[id] || IMPLS.e2b;
    var html = '<div class="impl-flow ' + data.cols + '">';
    for (var i = 0; i < data.nodes.length; i++) {
      var node = data.nodes[i];
      html += '<div class="impl-node' + (node.hot ? " is-hot" : "") + '"><strong>' + node.title + "</strong><span>" + node.sub + "</span></div>";
    }
    html += "</div><p class=\"topo-note\"><strong>" + data.title + "。</strong> " + data.note + "</p><ul>";
    for (var j = 0; j < data.points.length; j++) html += "<li>" + data.points[j] + "</li>";
    html += "</ul>";
    $("impl-stage").innerHTML = html;
  }

  function renderLife(id) {
    var track = $("life-track");
    var html = "";
    var current = LIFE[0];
    for (var i = 0; i < LIFE.length; i++) {
      var item = LIFE[i];
      if (item.id === id) current = item;
      html += '<button class="life-node' + (item.id === id ? " is-on" : "") + '" type="button" role="option" aria-selected="' + (item.id === id ? "true" : "false") + '" data-life="' + item.id + '"><strong>' + item.title + "</strong><span>" + item.sub + "</span></button>";
    }
    track.innerHTML = html;
    $("life-drill").innerHTML = "<h4>" + current.title + "</h4><p>" + current.detail + "</p>";
  }

  function renderProducts(filter) {
    var body = $("product-body");
    var html = "";
    for (var i = 0; i < PRODUCTS.length; i++) {
      var item = PRODUCTS[i];
      if (filter !== "all" && item.tags.indexOf(filter) === -1) continue;
      html += "<tr><td>" + item.name + "</td><td>" + item.tech + "</td><td>" + item.feat + "</td><td>" + item.role + "</td></tr>";
    }
    body.innerHTML = html || '<tr><td colspan="4">这一类在参考材料里没有单独条目。</td></tr>';
  }

  var stackId = "sandbox";
  var topoMode = "call";
  var runtimeId = "native";
  var guestId = "proc";
  var implId = "e2b";
  var lifeId = "template";
  var filterId = "all";

  renderStack(stackId);
  renderTopo(topoMode);
  renderRuntime(runtimeId);
  renderExec();
  renderGuest(guestId);
  renderImpl(implId);
  renderLife(lifeId);
  renderProducts(filterId);

  $("infra-stack").addEventListener("click", function (event) {
    var btn = event.target.closest("[data-layer]");
    if (!btn) return;
    stackId = btn.getAttribute("data-layer");
    renderStack(stackId);
  });

  document.querySelector(".topo-board").addEventListener("click", function (event) {
    var btn = event.target.closest("[data-topo]");
    if (!btn) return;
    topoMode = btn.getAttribute("data-topo");
    setSelected(document.querySelectorAll("[data-topo]"), "data-topo", topoMode);
    renderTopo(topoMode);
  });

  document.getElementById("isolate").addEventListener("click", function (event) {
    var btn = event.target.closest("[data-runtime]");
    if (!btn) return;
    runtimeId = btn.getAttribute("data-runtime");
    setSelected(document.querySelectorAll("[data-runtime]"), "data-runtime", runtimeId);
    renderRuntime(runtimeId);
  });

  $("exec-stepper").addEventListener("click", function (event) {
    var btn = event.target.closest("[data-step]");
    if (!btn) return;
    execIndex = Number(btn.getAttribute("data-step"));
    renderExec();
  });
  $("exec-prev").addEventListener("click", function () {
    if (execIndex > 0) execIndex -= 1;
    renderExec();
  });
  $("exec-next").addEventListener("click", function () {
    if (execIndex < STEPS.length - 1) execIndex += 1;
    renderExec();
  });

  document.querySelector(".guest-board").addEventListener("click", function (event) {
    var btn = event.target.closest("[data-guest]");
    if (!btn) return;
    guestId = btn.getAttribute("data-guest");
    setSelected(document.querySelectorAll("[data-guest]"), "data-guest", guestId);
    renderGuest(guestId);
  });

  document.querySelector(".agent-compare").addEventListener("click", function (event) {
    var btn = event.target.closest("[data-impl]");
    if (!btn) return;
    implId = btn.getAttribute("data-impl");
    setSelected(document.querySelectorAll("[data-impl]"), "data-impl", implId);
    renderImpl(implId);
  });

  $("life-track").addEventListener("click", function (event) {
    var btn = event.target.closest("[data-life]");
    if (!btn) return;
    lifeId = btn.getAttribute("data-life");
    renderLife(lifeId);
  });

  document.querySelector(".matrix-board").addEventListener("click", function (event) {
    var btn = event.target.closest("[data-filter]");
    if (!btn) return;
    filterId = btn.getAttribute("data-filter");
    setSelected(document.querySelectorAll("[data-filter]"), "data-filter", filterId);
    renderProducts(filterId);
  });
})();
