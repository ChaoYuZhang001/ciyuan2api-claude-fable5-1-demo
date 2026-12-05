// ============================================================================
// MISSION SYSTEM
// ============================================================================

class MissionManager {
  constructor(game) {
    this.game = game;
    this.missions = [];
    this.currentMission = null;
    this.completedMissions = [];

    this.initMissions();
    this.createUI();
  }

  initMissions() {
    this.missions = [
      {
        id: 'welcome',
        title: '欢迎来到Vice City',
        description: '探索这座城市',
        objectives: [
          { id: 'beach', text: '前往海滩', completed: false, checkFn: (player) => player.position.z < -80 },
          { id: 'car', text: '找到一辆车', completed: false, checkFn: (player) => player.isInVehicle },
          { id: 'drive', text: '开车兜风5秒', completed: false, timer: 0, duration: 5 }
        ],
        reward: { money: 100, message: '获得 $100' },
        dialogue: {
          start: '欢迎来到Vice City！让我带你熟悉这座城市...',
          complete: '干得好！你已经掌握了基本操作。'
        }
      },
      {
        id: 'city-tour',
        title: '城市巡游',
        description: '参观3个地标',
        objectives: [
          { id: 'north', text: '参观北部区域', completed: false, checkFn: (player) => player.position.z > 80 },
          { id: 'east', text: '参观东部区域', completed: false, checkFn: (player) => player.position.x > 80 },
          { id: 'center', text: '返回市中心', completed: false, checkFn: (player) => Math.abs(player.position.x) < 20 && Math.abs(player.position.z) < 20 }
        ],
        reward: { money: 200, message: '获得 $200' },
        dialogue: {
          start: '让我们参观一下整个城市吧！',
          complete: '你现在已经熟悉这座城市了！'
        }
      },
      {
        id: 'delivery',
        title: '紧急送货',
        description: '在3分钟内送达目的地',
        objectives: [
          { id: 'get-vehicle', text: '找一辆车', completed: false, checkFn: (player) => player.isInVehicle },
          { id: 'delivery', text: '开到指定地点', completed: false, checkFn: (player) => {
            const target = { x: -50, z: -50 };
            const dist = Math.sqrt(Math.pow(player.position.x - target.x, 2) + Math.pow(player.position.z - target.z, 2));
            return dist < 15;
          }, timeLimit: 180 }
        ],
        reward: { money: 500, message: '获得 $500！准时送达奖金！' },
        dialogue: {
          start: '紧急任务！请在3分钟内把这个包裹送到西南区域！',
          complete: '完美！你是最棒的快递员！',
          failed: '时间到了...任务失败。'
        }
      }
    ];
  }

  createUI() {
    const missionUI = `
      <div id="missionPanel" style="position: fixed; top: 20px; left: 20px; background: rgba(0,0,0,0.8); padding: 20px; border-radius: 10px; color: white; min-width: 300px; display: none; z-index: 1000; border: 2px solid #FF6B9D;">
        <h2 id="missionTitle" style="margin: 0 0 10px 0; color: #FF6B9D; font-size: 20px;">任务名称</h2>
        <p id="missionDesc" style="margin: 0 0 15px 0; color: #aaa; font-size: 14px;">任务描述</p>
        <div id="missionObjectives"></div>
        <div id="missionTimer" style="margin-top: 15px; color: #f39c12; font-weight: bold; display: none;"></div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', missionUI);
  }

  startMission(missionId) {
    const mission = this.missions.find(m => m.id === missionId);
    if (!mission) return;

    this.currentMission = { ...mission, startTime: Date.now(), objectives: mission.objectives.map(o => ({...o})) };

    // Show dialogue
    if (mission.dialogue.start) {
      this.game.dialogueSystem.show(mission.dialogue.start);
    }

    // Show mission UI
    this.updateUI();
    document.getElementById('missionPanel').style.display = 'block';
  }

  updateUI() {
    if (!this.currentMission) return;

    document.getElementById('missionTitle').textContent = this.currentMission.title;
    document.getElementById('missionDesc').textContent = this.currentMission.description;

    const objectivesHTML = this.currentMission.objectives.map(obj => {
      const icon = obj.completed ? '✓' : '○';
      const style = obj.completed ? 'color: #2ecc71; text-decoration: line-through;' : 'color: white;';
      return `<div style="${style} margin: 5px 0;">
        <span style="font-size: 20px; margin-right: 10px;">${icon}</span>${obj.text}
      </div>`;
    }).join('');

    document.getElementById('missionObjectives').innerHTML = objectivesHTML;

    // Show timer if mission has time limit
    const hasTimeLimit = this.currentMission.objectives.some(o => o.timeLimit);
    if (hasTimeLimit) {
      document.getElementById('missionTimer').style.display = 'block';
    }
  }

  update(deltaTime, player) {
    if (!this.currentMission) return;

    let allCompleted = true;

    this.currentMission.objectives.forEach(obj => {
      if (obj.completed) return;

      // Check time limit
      if (obj.timeLimit) {
        const elapsed = (Date.now() - this.currentMission.startTime) / 1000;
        const remaining = obj.timeLimit - elapsed;

        document.getElementById('missionTimer').textContent = `时间剩余: ${Math.ceil(remaining)}秒`;

        if (remaining <= 0) {
          this.failMission();
          return;
        }
      }

      // Check objective completion
      if (obj.checkFn && obj.checkFn(player)) {
        // Handle drive timer objective
        if (obj.duration) {
          if (!obj.timer) obj.timer = 0;
          obj.timer += deltaTime;
          if (obj.timer >= obj.duration) {
            obj.completed = true;
          }
        } else {
          obj.completed = true;
        }
      } else if (obj.duration) {
        obj.timer = 0; // Reset timer if condition not met
      }

      if (!obj.completed) allCompleted = false;
    });

    this.updateUI();

    if (allCompleted) {
      this.completeMission();
    }
  }

  completeMission() {
    if (!this.currentMission) return;

    // Show completion dialogue
    if (this.currentMission.dialogue.complete) {
      this.game.dialogueSystem.show(this.currentMission.dialogue.complete);
    }

    // Show reward
    if (this.currentMission.reward.message) {
      setTimeout(() => {
        this.game.dialogueSystem.show(this.currentMission.reward.message);
      }, 2000);
    }

    this.completedMissions.push(this.currentMission.id);
    document.getElementById('missionPanel').style.display = 'none';

    // Start next mission after delay
    setTimeout(() => {
      const nextMission = this.missions.find(m => !this.completedMissions.includes(m.id));
      if (nextMission) {
        this.startMission(nextMission.id);
      }
    }, 5000);

    this.currentMission = null;
  }

  failMission() {
    if (!this.currentMission) return;

    if (this.currentMission.dialogue.failed) {
      this.game.dialogueSystem.show(this.currentMission.dialogue.failed);
    }

    document.getElementById('missionPanel').style.display = 'none';
    this.currentMission = null;
  }
}

// ============================================================================
// DIALOGUE SYSTEM
// ============================================================================

class DialogueSystem {
  constructor() {
    this.currentDialogue = null;
    this.isTyping = false;
    this.typewriterSpeed = 50; // ms per character

    this.createUI();
  }

  createUI() {
    const dialogueUI = `
      <div id="dialogueBox" style="position: fixed; bottom: 100px; left: 50%; transform: translateX(-50%); background: rgba(0,0,0,0.9); padding: 25px 40px; border-radius: 15px; color: white; min-width: 600px; max-width: 800px; display: none; z-index: 1001; border: 3px solid #FF6B9D;">
        <div id="dialogueText" style="font-size: 18px; line-height: 1.6; min-height: 60px;"></div>
        <div id="dialogueControls" style="margin-top: 15px; text-align: right;">
          <button id="dialogueSkip" style="background: #FF6B9D; border: none; padding: 10px 20px; border-radius: 5px; color: white; cursor: pointer; font-size: 14px;">继续 [Space]</button>
        </div>
      </div>

      <div id="interactionPrompt" style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: rgba(0,0,0,0.8); padding: 15px 30px; border-radius: 10px; color: white; font-size: 16px; display: none; z-index: 999; border: 2px solid #FFD700;">
        按 F 键交互
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', dialogueUI);

    // Setup skip button
    document.getElementById('dialogueSkip').addEventListener('click', () => this.skip());
    document.addEventListener('keydown', (e) => {
      if (e.key === ' ' && this.currentDialogue) {
        e.preventDefault();
        this.skip();
      }
    });
  }

  show(text, options = {}) {
    this.currentDialogue = text;
    document.getElementById('dialogueBox').style.display = 'block';
    document.getElementById('dialogueText').textContent = '';

    this.isTyping = true;
    this.typeText(text);
  }

  typeText(text) {
    const element = document.getElementById('dialogueText');
    let index = 0;

    const type = () => {
      if (!this.isTyping) {
        element.textContent = text;
        return;
      }

      if (index < text.length) {
        element.textContent += text[index];
        index++;
        setTimeout(type, this.typewriterSpeed);
      } else {
        this.isTyping = false;
      }
    };

    type();
  }

  skip() {
    if (this.isTyping) {
      this.isTyping = false;
    } else {
      this.hide();
    }
  }

  hide() {
    document.getElementById('dialogueBox').style.display = 'none';
    this.currentDialogue = null;
  }

  showInteractionPrompt(show = true) {
    document.getElementById('interactionPrompt').style.display = show ? 'block' : 'none';
  }
}

export { MissionManager, DialogueSystem };
