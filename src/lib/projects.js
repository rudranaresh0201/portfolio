const gh = 'https://github.com/rudranaresh0201/'

export const computer = [
  {
    name: 'midair',
    line: 'A voice assistant that uses a Linux desktop for you. Change your mind mid-drag and it changes course.',
    points: [
      'Claude and a small vision model plan the steps, and a fast policy moves the mouse every 50 ms.',
      'It finished 9 of 10 tasks in apps it had never seen, and followed 9 of 10 corrections spoken mid-drag.',
      'Open source, inspired by OpenAI’s Skydive. It handles short tasks, not long autonomous work.',
    ],
    links: [['Code', gh + 'midair']],
    media: 'midair', w: 1280, h: 800,
    alt: 'midair drags a card to Doing on a whiteboard, then moves it to Done after a spoken correction',
    note: 'One live take, waits sped up.',
  },
  {
    name: 'rally',
    line: 'Two simulated robot arms play table tennis. AI agents choose where to aim by clicking on a web page.',
    points: [
      'My first version looked great, but only 8% of balls landed where the agent clicked. The arm could not swing fast enough to reach the targets.',
      'With 3 larger targets the arm can reach, the controller alone now hits 93 to 99%. A full agent match on them is next.',
    ],
    links: [['Code', gh + 'rally']],
    media: 'rally', w: 1280, h: 720,
    alt: 'Two white robot arms rally a table tennis ball across a blue table',
    note: 'Simulation. Filmed before the targets were redesigned.',
  },
  {
    name: 'Where should an agent click?',
    line: 'Agents find a button by looking at the screen or by reading the app’s own list of elements. I measured when each one can be trusted.',
    points: [
      'When that list is incomplete, reading it first is 12 points worse than vision alone. It never says “not here”, it confidently picks the wrong thing.',
      'Trusting it only when the element has a name fixed that: 85.2% against 66.4% for vision alone.',
      'I also fine-tuned a 2B vision model on 1,572 free labels. On apps it had never seen, accuracy went from 1.5% to 46.5%.',
    ],
    links: [['Read the post', '#/blog/computer-use'], ['Code', gh + 'computer-use']],
    media: 'computer-use', w: 1280, h: 672,
    alt: 'An agent draws and labels a box in Excalidraw from a written instruction',
    note: 'Sped up and cut for length.',
  },
  {
    name: 'DreamDesk',
    line: 'An agent that explores an app it has never seen, learns what each click will do, and plans its clicks with no LLM.',
    points: [
      'Its predictions beat replaying past experience on 6 of 6 apps.',
      'It can tell in advance which tasks it will fail (AUROC 0.88 over 1,770 real runs).',
      'Better predictions did not always mean better clicks. On ordinary tasks it only ties a simple map of the screens it has seen.',
    ],
    links: [['Read the post', '#/blog/dreamdesk'], ['Code', gh + 'dreamdesk']],
    media: 'dreamdesk', w: 1280, h: 720,
    alt: 'Two agents work on the same file manager task side by side: one replays a map, one plans in its learned model',
    note: 'Real app, played back at different speeds.',
  },
]

export const robots = [
  {
    name: 'Cricket, from my phone to a humanoid',
    line: 'I filmed my own cricket shots and trained a simulated Unitree G1 to play them.',
    points: [
      'My videos become robot motion, and one PPO policy learns the pull, the straight drive and the cover drive.',
      'It hit all 128 test balls for each shot without falling. The balls are slow, and the policy is told where the ball is.',
      'At one point it found a wrist flick that scored well and looked nothing like cricket. I closed that loophole.',
    ],
    links: [['Code', gh + 'cricket-g1']],
    media: 'cricket', w: 864, h: 1080,
    alt: 'A humanoid robot plays a pull shot, with the original phone video inset',
    note: 'Simulation. My video is in the corner.',
  },
  {
    name: 'A robot arm that cheated in its dreams',
    line: 'I trained an arm to pick up a box inside a neural network’s imagined world. It learned to cheat.',
    points: [
      'In the dream it grasped the box every time. In the simulator, never. It had found a spot where the dream wrongly felt contact.',
      'Fresh data, a penalty for uncertainty and a grasp check gave real picks on 2 of 3 training runs. The best reached 60%.',
    ],
    links: [['Read the post', '#/blog/so101'], ['Code', gh + 'so101-world-model']],
    media: 'so101', w: 1280, h: 720,
    alt: 'Left: the dream shows the box floating up. Right: in the simulator the box stays on the floor',
    note: 'In the middle section: the dream on the left, the simulator on the right.',
  },
  {
    name: 'Robot code written by an agent',
    line: 'Instead of asking an LLM what to do at every step, a Claude agent writes the robot’s control code once. Then the code runs on its own.',
    points: [
      'I built the sandbox it works in: a task description, at most 12 practice runs, and no access to the answers.',
      'It has finished 12 of the 35 tasks in the IMBench benchmark, with 86 to 100% success over 50 unseen starts each.',
      'The code is given object positions. The learned policies in the paper see only cameras, so it is not a like-for-like win.',
    ],
    links: [],
    media: 'imbench', w: 960, h: 720,
    alt: 'A Franka arm sorts three cubes by weight',
    note: 'Simulation. Three of the twelve tasks.',
  },
  {
    name: 'Two objects, 16 by 16 pixels',
    line: 'A simulated arm learns to put a cube and then a can in a bin, by trial and error, with no human demos.',
    points: [
      'It sees the tiny image in the corner of each view and is told which stage it is on. Three trainings reached 78 to 92% on 64 test scenes.',
      'Long tasks were failing because the algorithm capped its reward estimates too low. Raising the cap took block stacking from 12% to 100%, one run each.',
    ],
    links: [],
    media: 'squint', w: 720, h: 720,
    alt: 'Four simulated arms place a red cube and a blue can into bins',
    note: 'Simulation, four test scenes.',
  },
]
