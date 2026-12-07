"use strict";

// ==========================================
// 1. 游戏基础状态
// ==========================================

let antiFraudScore = 0;
let currentScene = "start";
let history = [];

let typingTimer = null;
let typing = false;
let fullText = "";
let currentIndex = 0;

let dialNumber = "";
let currentCall = false;


// ==========================================
// 2. 完整剧情数据
// ==========================================

const story = {

  // ---------- 第一章：清晨 ----------

  start: {
    chapter: "第一章 · 清晨",
    speaker: "旁白",
    text: "早上 8:15。\n\n阳光透过窗帘照进房间。\n\n你刚刚起床，准备开始一天的学习生活。\n\n突然，床头的手机响了起来。",
    next: "incoming"
  },

  incoming: {
    chapter: "第一章 · 陌生来电",
    speaker: "系统提示",
    text: "你的手机正在响铃。\n\n屏幕显示：当地运营商 A。",
    phone: "incoming"
  },

  // ---------- 第二章：运营商 ----------

  operator: {
    chapter: "第二章 · 运营商通知",
    speaker: "自动语音",
    text: "Please dial 1 for English service.\n\nDial 2 for Chinese service.",
    phone: "dial"
  },

  innerThought1: {
    chapter: "第二章 · 陌生来电",
    speaker: "我的内心",
    text: "电话终于接通了。\n\n奇怪，我最近并没有发送过什么短信。\n\n为什么运营商突然说我的号码涉嫌诈骗？",
    next: "warning"
  },

  english: {
    chapter: "第二章 · 运营商通知",
    speaker: "自动语音",
    text: "English service is currently unavailable.\nPlease try Chinese service.",
    next: "operator"
  },

  warning: {
    chapter: "第二章 · 涉嫌违法",
    speaker: "所谓的运营商客服",
    text: "您好，请问是林 XX 先生吗？\n\n我们查询到您的电话因涉嫌向多人发送诈骗短信，将于 3 日后停止服务。\n\n您可能涉嫌违法行为，请配合我们的调查。",
    choices: [
      {
        text: "挂断电话",
        next: "ending2"
      },
      {
        text: "继续接听，询问怎么办",
        next: "askHelp"
      },
      {
        text: "要求通过官方渠道核实",
        next: "ending3"
      }
    ]
  },

  askHelp: {
    chapter: "第二章 · 紧急情况",
    speaker: "小林",
    text: "我最近没有发送过诈骗短信啊！\n\n我该怎么办？",
    next: "transfer"
  },

  // ---------- 第三章：假冒公安机关 ----------

  transfer: {
    chapter: "第三章 · 电话转接",
    speaker: "所谓的运营商客服",
    text: "您先不要着急。\n\n现为您接通江东市公安局。",
    next: "police"
  },

  police: {
    chapter: "第三章 · 公安机关来电",
    speaker: "所谓的警察",
    text: "您好，这里是江东市公安局。",
    next: "linExplain"
  },

  linExplain: {
    chapter: "第三章 · 说明情况",
    speaker: "小林",
    text: "您好，我是小林。\n\nA 运营商说我的电话涉嫌向多人发送诈骗短信，并将于 3 日后停止服务，我可能涉嫌违法行为，我该怎么办？",
    next: "innerThought2"
  },

  innerThought2: {
    chapter: "第三章 · 疑虑",
    speaker: "我的内心",
    text: "等等，运营商怎么会直接帮我转接公安机关？\n\n这件事是不是有些不对劲？",
    next: "policeReply"
  },

  policeReply: {
    chapter: "第三章 · 所谓案件调查",
    speaker: "所谓的警察",
    text: "您先不要紧张。\n\n我们这里确实收到相关信息，需要进一步核实您的情况。\n\n您现在是否方便配合调查？",
    choices: [
      {
        text: "继续配合对方调查",
        next: "investigation"
      },
      {
        text: "询问警号、单位和案件信息",
        next: "identity"
      },
      {
        text: "挂断电话，独立核实",
        next: "ending4"
      }
    ]
  },

  // ---------- 第四章：身份核实 ----------

  investigation: {
    chapter: "第四章 · 身份核实",
    speaker: "所谓的警察",
    text: "为了进一步核实您的身份，请提供您的护照号码、身份证号码以及目前所在地址。",
    choices: [
      {
        text: "提供全部个人信息",
        next: "secret"
      },
      {
        text: "拒绝提供，要求独立核实",
        next: "ending4"
      },
      {
        text: "询问为什么需要这些信息",
        next: "secret"
      }
    ]
  },

  identity: {
    chapter: "第四章 · 身份核实",
    speaker: "所谓的警察",
    text: "对方报出了一串警号和案件编号。\n\n听起来十分正式，但你无法仅凭这些信息确认对方的真实身份。",
    choices: [
      {
        text: "相信对方，继续配合",
        next: "secret"
      },
      {
        text: "挂断电话，独立核实",
        next: "ending4"
      }
    ]
  },

  // ---------- 第五章：保密要求 ----------

  secret: {
    chapter: "第五章 · 保密要求",
    speaker: "所谓的警察",
    text: "由于案件正在调查，请不要向任何人透露相关情况，包括你的家人、朋友和学校老师。\n\n请严格遵守保密要求。",
    choices: [
      {
        text: "答应对方，继续保密",
        next: "money"
      },
      {
        text: "觉得不合理，向朋友或学校求助",
        next: "ending5"
      },
      {
        text: "挂断电话，通过官方渠道核实",
        next: "ending4"
      }
    ]
  },

  // ---------- 第六章：财产风险 ----------

  money: {
    chapter: "第六章 · 财产风险",
    speaker: "所谓的警察",
    text: "目前案件情况比较特殊。\n\n我们怀疑您的银行账户存在资金安全风险，需要您配合核查。",
    choices: [
      {
        text: "提供银行卡相关信息",
        next: "transferMoney"
      },
      {
        text: "提供手机验证码",
        next: "transferMoney"
      },
      {
        text: "拒绝提供敏感信息",
        next: "ending5"
      }
    ]
  },

  transferMoney: {
    chapter: "第六章 · 最后的要求",
    speaker: "所谓的警察",
    text: "请您按照我们的要求进行下一步操作。\n\n我们需要您配合资金核查。",
    choices: [
      {
        text: "按照对方要求进行转账",
        next: "ending6"
      },
      {
        text: "突然意识到不对，停止操作",
        next: "ending5"
      },
      {
        text: "挂断电话并联系真实警方及银行",
        next: "ending5"
      }
    ]
  },

  // ---------- 第七章：结局 ----------

  ending1: {
    ending: true,
    type: "success",
    icon: "✓",
    title: "保持警惕",
    description: "你选择不接听陌生来电。\n\n随后，你通过运营商官方 App 和官方网站进行查询，没有发现相关异常通知。\n\n你成功避免了潜在风险。",
    review: [
      "陌生来电不代表必须接听。",
      "来电显示可能被伪造。",
      "可以通过运营商官方渠道核实。",
      "拒绝可疑来电是合理的安全选择。"
    ]
  },

  ending2: {
    ending: true,
    type: "success",
    icon: "✓",
    title: "及时止损",
    description: "你意识到电话内容存在异常，选择立即挂断。\n\n你没有继续听从对方的指示，也没有提供任何个人信息。",
    review: [
      "不要被所谓的停机期限制造的紧迫感影响。",
      "涉嫌违法的说法不能仅凭一通电话认定。",
      "遇到可疑电话，可以先挂断，再独立核实。"
    ]
  },

  ending3: {
    ending: true,
    type: "success",
    icon: "✓",
    title: "理性核实",
    description: "你没有直接相信对方，而是要求通过官方渠道查询。\n\n你决定结束通话。",
    review: [
      "不要使用陌生来电者提供的号码进行核实。",
      "自行查找官方网站和官方联系方式。",
      "独立核实比听取对方自我证明更可靠。"
    ]
  },

  ending4: {
    ending: true,
    type: "success",
    icon: "✓",
    title: "识破冒充",
    description: "你挂断了电话。\n\n你意识到，电话转接、警号、案件编号和严肃的语气，都不能证明对方是真正的警察。",
    review: [
      "电话转接不能证明对方真实身份。",
      "警号和案件编号也需要独立核实。",
      "不要向陌生来电者提供敏感个人信息。",
      "遇到冒充公检法的情况，应立即停止沟通。"
    ]
  },

  ending5: {
    ending: true,
    type: "warning",
    icon: "!",
    title: "险些上当",
    description: "你终于发现了异常。\n\n对方不断要求你保密、提供敏感信息，甚至涉及资金核查。\n\n你及时停止操作，成功避免了进一步损失。",
    review: [
      "要求对家人和朋友保密，是值得警惕的信号。",
      "不要提供银行卡密码和短信验证码。",
      "不要按照陌生来电者要求转账。",
      "如果已经泄露信息，应立即采取账户保护措施。"
    ]
  },

  ending6: {
    ending: true,
    type: "danger",
    icon: "!",
    title: "陷入骗局",
    description: "你按照对方的要求进行了操作。\n\n几分钟后，你发现事情似乎并不对劲。\n\n对方已经失去联系。\n\n你意识到自己可能遭遇了电信诈骗。",
    review: [
      "立即停止操作，不要继续转账。",
      "尽快联系银行寻求账户风险控制。",
      "保存通话、聊天及转账记录。",
      "及时向当地警方报案。",
      "如果泄露了密码或验证码，尽快保护相关账户。"
    ]
  }

};
// ==========================================
// 3. 人物立绘管理
// ==========================================

const characterArea =
  document.getElementById("character-area");

const characterImage =
  document.getElementById("character-image");

const characterCaption =
  document.getElementById("character-caption");


function updateCharacter(sceneId) {

  const characters = {

    warning: {
      image: "assets/images/operator.png",
      name: "运营商客服（游戏角色）"
    },

    askHelp: {
      image: "assets/images/operator.png",
      name: "小林"
    },

    transfer: {
      image: "assets/images/operator.png",
      name: "运营商客服（游戏角色）"
    },

    police: {
      image: "assets/images/fake-police.png",
      name: "假冒警察（诈骗角色）"
    },

    policeReply: {
      image: "assets/images/fake-police.png",
      name: "假冒警察（诈骗角色）"
    },

    investigation: {
      image: "assets/images/fake-police.png",
      name: "假冒警察（诈骗角色）"
    },

    identity: {
      image: "assets/images/fake-police.png",
      name: "假冒警察（诈骗角色）"
    },

    secret: {
      image: "assets/images/fake-police.png",
      name: "假冒警察（诈骗角色）"
    },

    money: {
      image: "assets/images/fake-police.png",
      name: "假冒警察（诈骗角色）"
    },

    transferMoney: {
      image: "assets/images/fake-police.png",
      name: "假冒警察（诈骗角色）"
    }

  };

  const character = characters[sceneId];

  if (!character) {
    characterArea.classList.add("hidden");
    return;
  }

  characterImage.src = character.image;

  characterImage.alt = character.name;

  characterCaption.textContent = character.name;

  characterArea.classList.remove("hidden");

}


// 图片加载失败时隐藏立绘，避免破图
characterImage.addEventListener("error", () => {
  characterArea.classList.add("hidden");
});


// ==========================================
// 4. 获取页面元素
// ==========================================

const dialogue =
  document.getElementById("dialogue");

const speaker =
  document.getElementById("speaker");

const chapter =
  document.getElementById("chapter");

const nextBtn =
  document.getElementById("next-btn");

const choicePanel =
  document.getElementById("choice-panel");

const choicesContainer =
  document.getElementById("choices");


// 手机界面
const phoneUI =
  document.getElementById("phone-ui");

const incomingView =
  document.getElementById("incoming-view");

const dialView =
  document.getElementById("dial-view");

const activeView =
  document.getElementById("active-view");

const dialDisplay =
  document.getElementById("dial-display");

const phoneCaller =
  document.getElementById("phone-caller");

const activeCaller =
  document.getElementById("active-caller");


// 结局界面
const endingPanel =
  document.getElementById("ending-panel");

const endingTitle =
  document.getElementById("ending-title");

const endingDescription =
  document.getElementById("ending-description");

const endingIcon =
  document.getElementById("ending-icon");

const reviewContent =
  document.getElementById("review-content");


// 游戏场景
const sceneElement =
  document.getElementById("scene");


// ==========================================
// 5. 页面元素检查
// ==========================================

const requiredElements = {
  dialogue,
  speaker,
  chapter,
  nextBtn,
  choicePanel,
  choicesContainer,
  phoneUI,
  incomingView,
  dialView,
  activeView,
  dialDisplay,
  phoneCaller,
  activeCaller,
  endingPanel,
  endingTitle,
  endingDescription,
  endingIcon,
  reviewContent,
  sceneElement
};

const missingElements =
  Object.keys(requiredElements).filter(
    key => !requiredElements[key]
  );

if (missingElements.length > 0) {

  console.error(
    "HTML 缺少以下元素：",
    missingElements
  );

}


// ==========================================
// 6. 场景背景管理
// ==========================================

function getSceneBackground(sceneId) {

  const backgrounds = {

    bedroom:
      "assets/images/scene-bedroom.jpg",

    phone:
      "assets/images/scene-phone.jpg",

    call:
      "assets/images/scene-call.jpg",

    ending:
      "assets/images/scene-ending.jpg"

  };

  if (sceneId === "start") {
    return backgrounds.bedroom;
  }

  if (sceneId === "incoming") {
    return backgrounds.phone;
  }

  if (sceneId.startsWith("ending")) {
    return backgrounds.ending;
  }

  return backgrounds.call;

}


// ==========================================
// 7. 切换背景
// ==========================================

function updateBackground(sceneId) {

  const background =
    getSceneBackground(sceneId);

  sceneElement.style.backgroundImage = `
    linear-gradient(
      0deg,
      rgba(10, 12, 18, 0.98),
      rgba(10, 12, 18, 0.12)
    ),
    url("${background}")
  `;

  sceneElement.style.backgroundSize =
    "cover";

  sceneElement.style.backgroundPosition =
    "center";

}


// ==========================================
// 8. 显示剧情场景
// ==========================================

function renderScene(sceneId) {

  // 清除上一段逐字动画
  clearTimeout(typingTimer);

  typing = false;

  currentScene = sceneId;

  const scene = story[sceneId];

  if (!scene) {

    console.error(
      "找不到剧情场景：",
      sceneId
    );

    return;

  }

  // 保存剧情记录
  history.push(sceneId);

  // 重置界面
  choicePanel.classList.add("hidden");

  endingPanel.classList.add("hidden");

  nextBtn.classList.add("hidden");

  phoneUI.classList.add("hidden");

  incomingView.classList.add("hidden");

  dialView.classList.add("hidden");

  activeView.classList.add("hidden");


  // 进入来电场景时重置通话状态
  if (sceneId === "incoming") {

    currentCall = false;

    dialNumber = "";

  }


  // 手机界面切换
  if (scene.phone === "incoming") {

    phoneUI.classList.remove("hidden");

    incomingView.classList.remove("hidden");

    if (phoneCaller) {
      phoneCaller.textContent =
        "当地运营商 A";
    }

  }

  else if (scene.phone === "dial") {

    phoneUI.classList.remove("hidden");

    dialView.classList.remove("hidden");

    dialNumber = "";

    dialDisplay.textContent = "_";

  }

  else if (
    currentCall &&
    !scene.ending
  ) {

    phoneUI.classList.remove("hidden");

    activeView.classList.remove("hidden");

    activeCaller.textContent =
      sceneId === "police" ||
      sceneId === "linExplain" ||
      sceneId === "innerThought2" ||
      sceneId === "policeReply" ||
      sceneId === "investigation" ||
      sceneId === "identity" ||
      sceneId === "secret" ||
      sceneId === "money" ||
      sceneId === "transferMoney"
        ? "江东市公安局（来电者自称）"
        : "当地运营商 A";

  }


  // 更新章节和说话人
  chapter.textContent =
    scene.chapter || "游戏进行中";

  speaker.textContent =
    scene.speaker || "旁白";


  // 更新背景
  updateBackground(sceneId);


  // 更新人物立绘
  updateCharacter(sceneId);


  // 如果是结局，显示结局页面
  if (scene.ending) {

    showEnding(scene);

    return;

  }


  // 显示剧情文字
  typeText(scene.text || "");

}


// ==========================================
// 9. 逐字显示文字
// ==========================================

function typeText(text) {

  clearTimeout(typingTimer);

  fullText = text;

  currentIndex = 0;

  typing = true;

  dialogue.textContent = "";

  nextBtn.classList.add("hidden");

  function write() {

    if (currentIndex < fullText.length) {

      dialogue.textContent +=
        fullText[currentIndex];

      currentIndex++;

      typingTimer = setTimeout(
        write,
        35
      );

    }

    else {

      typing = false;

      showNextAction();

    }

  }

  write();

}


// ==========================================
// 10. 对话完成后的操作
// ==========================================

function showNextAction() {

  const scene = story[currentScene];

  if (!scene) return;


  // 手机来电和拨号场景由手机按钮处理
  if (
    scene.phone === "incoming" ||
    scene.phone === "dial"
  ) {

    return;

  }


  // 有选项时显示选项
  if (scene.choices) {

    renderChoices(scene.choices);

  }

  // 有下一步时显示继续按钮
  else if (scene.next) {

    nextBtn.classList.remove("hidden");

  }

}


// ==========================================
// 11. 继续按钮
// ==========================================

nextBtn.addEventListener(
  "click",
  () => {

    // 如果文字还没播放完，点击后直接显示全文
    if (typing) {

      clearTimeout(typingTimer);

      dialogue.textContent = fullText;

      typing = false;

      showNextAction();

      return;

    }

    const scene = story[currentScene];

    if (scene && scene.next) {

      renderScene(scene.next);

    }

  }
);


// ==========================================
// 12. 生成剧情选择按钮
// ==========================================

function renderChoices(choices) {

  choicePanel.classList.remove("hidden");

  choicesContainer.innerHTML = "";


  choices.forEach(
    (choice, index) => {

      const button =
        document.createElement("button");

      button.className = "choice-btn";

      button.textContent =
        `${String.fromCharCode(65 + index)}. ${choice.text}`;


      button.addEventListener(
        "click",
        () => {

          // 防止重复点击
          if (button.disabled) return;

          button.disabled = true;

          // 安全选择加分
          if (
            choice.next === "ending3" ||
            choice.next === "ending4" ||
            choice.next === "ending5"
          ) {

            antiFraudScore += 20;

          }

          renderScene(choice.next);

        }
      );


      choicesContainer.appendChild(button);

    }
  );

}
// ==========================================
// 13. 结局显示系统
// ==========================================

function showEnding(scene) {

  // 隐藏游戏场景
  sceneElement.classList.add("hidden");

  choicePanel.classList.add("hidden");

  nextBtn.classList.add("hidden");

  phoneUI.classList.add("hidden");

  // 显示结局界面
  endingPanel.classList.remove("hidden");

  // 更新结局内容
  endingIcon.textContent =
    scene.icon || "!";

  endingTitle.textContent =
    scene.title || "游戏结束";

  endingDescription.textContent =
    scene.description || "";

  // 清空旧的复盘内容
  reviewContent.innerHTML = "";

  // 生成反诈知识复盘
  (scene.review || []).forEach(item => {

    const div =
      document.createElement("div");

    div.className = "review-item";

    div.textContent = "• " + item;

    reviewContent.appendChild(div);

  });

  // 根据结局类型设置颜色
  if (scene.type === "success") {

    endingIcon.style.color = "#31b77a";

  }

  else if (scene.type === "warning") {

    endingIcon.style.color = "#e5a33c";

  }

  else {

    endingIcon.style.color = "#e45151";

  }

  // 设置结局背景
  endingPanel.style.backgroundImage = `
    linear-gradient(
      rgba(17, 20, 27, 0.88),
      rgba(17, 20, 27, 0.96)
    ),
    url("assets/images/scene-ending.jpg")
  `;

  endingPanel.style.backgroundSize =
    "cover";

  endingPanel.style.backgroundPosition =
    "center";

  // 停止通话状态
  currentCall = false;

  // 停止所有音频
  stopAllSounds();

}


// ==========================================
// 14. 重新开始游戏
// ==========================================

function restartGame() {

  // 重置游戏数据
  antiFraudScore = 0;

  currentScene = "start";

  history = [];

  dialNumber = "";

  currentCall = false;

  typing = false;

  currentIndex = 0;

  fullText = "";

  clearTimeout(typingTimer);

  // 清理旧剧情选项
  choicesContainer.innerHTML = "";

  // 重置界面
  sceneElement.classList.remove("hidden");

  endingPanel.classList.add("hidden");

  choicePanel.classList.add("hidden");

  nextBtn.classList.add("hidden");

  phoneUI.classList.add("hidden");

  incomingView.classList.add("hidden");

  dialView.classList.add("hidden");

  activeView.classList.add("hidden");

  characterArea.classList.add("hidden");

  dialogue.textContent = "";

  // 停止音频
  stopAllSounds();

  // 重新进入第一幕
  renderScene("start");

}


// ==========================================
// 15. 手机接听和拒绝
// ==========================================

const answerBtn =
  document.getElementById("answer-btn");

const declineBtn =
  document.getElementById("decline-btn");


if (answerBtn) {

  answerBtn.addEventListener(
    "click",
    () => {

      stopSound("ringtone");

      playSound("connect");

      currentCall = true;

      renderScene("operator");

    }
  );

}


if (declineBtn) {

  declineBtn.addEventListener(
    "click",
    () => {

      stopSound("ringtone");

      playSound("hangup");

      currentCall = false;

      renderScene("ending1");

    }
  );

}


// ==========================================
// 16. 拨号键盘
// ==========================================

const dialButtons =
  document.querySelectorAll("#dial-pad button");


dialButtons.forEach(button => {

  button.addEventListener(
    "click",
    () => {

      // 每次只能输入一个数字
      if (!dialView.classList.contains("hidden")) {

        if (dialNumber.length >= 1) return;

        dialNumber =
          button.dataset.number;

        if (!dialNumber) return;

        dialDisplay.textContent =
          dialNumber;

        playSound("dial");

      }

    }
  );

});


// ==========================================
// 17. 确认拨号
// ==========================================

const dialConfirm =
  document.getElementById("dial-confirm");


if (dialConfirm) {

  dialConfirm.addEventListener(
    "click",
    () => {

      console.log(
        "当前拨号：",
        dialNumber
      );

      if (dialNumber === "2") {

        // 接通中文服务
        currentCall = true;

        activeCaller.textContent =
          "当地运营商 A";

        playSound("connect");

        renderScene("innerThought1");

      }

      else if (dialNumber === "1") {

        dialDisplay.textContent =
          "英文服务暂不可用";

        dialNumber = "";

      }

      else {

        dialDisplay.textContent =
          "请先拨打数字 2";

        dialNumber = "";

      }

    }
  );

}


// ==========================================
// 18. 电话挂断
// ==========================================

const hangupBtn =
  document.getElementById("hangup-btn");


if (hangupBtn) {

  hangupBtn.addEventListener(
    "click",
    () => {

      currentCall = false;

      stopAllSounds();

      playSound("hangup");

      renderScene("ending2");

    }
  );

}


// ==========================================
// 19. 音频管理系统
// ==========================================

const sounds = {

  ringtone:
    document.getElementById("ringtone"),

  dial:
    document.getElementById("dial-sound"),

  connect:
    document.getElementById("connect-sound"),

  hangup:
    document.getElementById("hangup-sound"),

  operator:
    document.getElementById("operator-voice"),

  police:
    document.getElementById("police-voice"),

  lin:
    document.getElementById("lin-voice")

};


// 播放音频
function playSound(name) {

  const sound = sounds[name];

  if (!sound) {

    console.warn(
      "找不到音频：",
      name
    );

    return;

  }

  sound.pause();

  sound.currentTime = 0;

  const playPromise = sound.play();

  if (playPromise !== undefined) {

    playPromise.catch(error => {

      console.warn(
        "音频播放失败：",
        name,
        error
      );

    });

  }

}


// 停止指定音频
function stopSound(name) {

  const sound = sounds[name];

  if (!sound) return;

  sound.pause();

  try {

    sound.currentTime = 0;

  }

  catch (error) {

    console.warn(
      "音频重置失败：",
      name
    );

  }

}


// 停止全部音频
function stopAllSounds() {

  Object.keys(sounds).forEach(name => {

    stopSound(name);

  });

}


// ==========================================
// 20. 来电铃声控制
// ==========================================

function startRingtone() {

  playSound("ringtone");

}


// ==========================================
// 21. 游戏启动
// ==========================================

// 检查必要页面元素
if (missingElements.length > 0) {

  console.error(
    "游戏启动失败，请检查 HTML 元素 ID。"
  );

}

else {

  console.log(
    "反诈互动游戏启动成功！"
  );

  renderScene("start");

}


// ==========================================
// game.js 完整结束
// ==========================================