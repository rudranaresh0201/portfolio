<script>

  import Strip from './Strip.svelte'
  import Part from './Part.svelte'
  import Clocks from './Clocks.svelte'
  import Landing from './Landing.svelte'
  import Tests from './Tests.svelte'
  const gh = 'https://github.com/rudranaresh0201/'
</script>

<section class="intro" id="top">
  <div>
    <h1>Hi, I’m Rudra.</h1>
    <p>I’m a third-year electronics student at VJTI Mumbai. I build agents that use computers, and I teach robots in simulation. I just like to build cool stuff and keep learning.</p>
    <p>This page is my notebook: what I built, what broke, and what I learned from it.</p>
    <p class="links"><a href="https://github.com/rudranaresh0201" target="_blank" rel="noopener">GitHub</a><a href="https://linkedin.com/in/rudra-naresh-790751321" target="_blank" rel="noopener">LinkedIn</a><a href="mailto:rudranaresh2018@gmail.com">Email</a></p>
  </div>
  <img src="me/portrait.jpg" alt="Rudra sitting by a fountain, smiling" />
</section>

<section id="computer-use">
  <h2>Computer use</h2>
  <p class="lead">I started with one small question. When an agent decides to click Save, how does it know where Save is?</p>

  <Part title="Where should an agent click?" when="October 2026" links={[['Read the post', '#/blog/computer-use'], ['Code', gh + 'computer-use']]}>
    <p>There are two ways to find a button. You can look at the screen, or you can ask the app for its own list of buttons, the one it keeps for screen readers. The list is exact and free, so most agents read it first.</p>
    <p>But that list has holes. Icons often have no name, and anything drawn on a canvas is missing. And it never says “I’m not sure”. On a page with three Archive buttons, it confidently hands you the first one. Reading it first scored 55%. Ignoring it and just looking scored 66%.</p>
    <p>So I made a rule: trust the list only when the button has a name, otherwise look. That got <b>85%</b> on the same 250 clicks.</p>
    <p>For the looking part I trained a small 2B model. The app’s own list labelled 1,572 examples for me, for free. On apps it had never seen, it went from 1.5% to 46.5%.</p>
    <Strip items={[
      { v: 'work/computer-use', r: 1.9, cap: 'one prompt, several apps (sped up and cut)' },
      { i: 'blog/computer-use/size_quartiles.png', r: 1.5, paper: true, cap: 'small icons are still the weak spot' },
    ]} />
  </Part>

  <Part title="DreamDesk" when="November 2026" links={[['Read the post', '#/blog/dreamdesk'], ['Code', gh + 'dreamdesk']]}>
    <p>Next I tried the opposite: an agent with no LLM at all. Drop it into an app it has never seen, let it click around 500 times, and let it learn what each click does. Then it plans inside what it learned.</p>
    <p>It did learn real structure. It predicted screens it had never reached better than memorising did, on 6 of 6 apps. It could even tell which tasks it was going to fail.</p>
    <p>Then came the humbling part. I trained a policy inside the model, and on new goals it was no better than random clicking. A plain map of visited screens beat it. What did beat the map was planning: when the goal was a new combination of things it had seen separately, the map solved 4% and planning solved 20%.</p>
    <Strip items={[
      { v: 'work/dreamdesk', r: 1.78, cap: 'the map replays what it saw, the dream plans ahead' },
      { i: 'blog/dreamdesk/fig_wm.png', r: 1.6, paper: true, cap: 'the model against memorising, on 6 apps' },
    ]} />
  </Part>

  <Part title="midair" when="December 2026" links={[['Code', gh + 'midair']]}>
    <p>Agents take a screenshot, think, click, and only then look again. If you change your mind halfway, too bad. OpenAI’s Skydive showed a better way, so I built a small open version for Linux.</p>
    <p>You talk to it, and it listens while it moves. Say “move it to Doing”, then “no, Done” in the middle of the drag, and it changes course. The trick is to split the work by speed.</p>
    <Clocks />
    <p>The best bug: the vision model would find the button correctly, but the answer was 1.4 seconds old. If the window had moved, the mouse went to where the button used to be. I added a tracker that makes up for the missed movement. Hits on a moving window went from 11 to <b>19 out of 20</b>.</p>
    <p>It finished 9 of 10 tasks in apps it had never seen, from a list I wrote down before opening any of them. My learned steering still only ties a controller I wrote by hand, and it only does short tasks.</p>
    <Strip items={[
      { v: 'work/midair', r: 1.6, cap: '“no, put it in Done”, halfway through the drag' },
      { v: 'shots/midair-ask', r: 1.6, cap: 'asking Claude a question by voice' },
      { v: 'shots/midair-play', r: 1.6, cap: 'finding a song' },
    ]} />
  </Part>

  <Part title="rally" when="December 2026" links={[['Code', gh + 'rally']]}>
    <p>I play table tennis, so this one was coming. Can an agent that only sees a web page play it with a robot? The agent looks at the page and clicks where it wants the ball to go. A fast controller, trained with RL, swings the arm.</p>
    <p>It looked great, and the film came out great. Then I checked the logs. The agent had clicked the target it named 278 times out of 278, and only <b>8%</b> of the balls landed there. Shots fell about 35 cm short.</p>
    <p>I went through the chain one part at a time. The plan asked for a 2 m/s swing, and the arm could only do 1.8. The robot was never able to reach those targets. So I moved them to where the arm can really put the ball, and now 93 to 99% land in the target.</p>
    <Landing />
    <p>One more check hurt a bit. midair won 71 to 79% of points against another model, but always aiming at one corner, with no agent at all, won just as often. A full match on the new targets is next.</p>
    <Strip items={[
      { v: 'shots/rally-low', r: 1.78, cap: 'the opening shot of the film' },
      { v: 'shots/rally-end', r: 1.78, cap: 'over the shoulder, slowed down' },
      { v: 'shots/rally-screen', r: 1.78, cap: 'a match, with midair’s own screen in the corner' },
      { v: 'shots/rally-top', r: 1.78, cap: 'from above: rings are the targets' },
    ]} h={205} />
    <p class="small">All rally videos were filmed before I moved the targets.</p>
  </Part>

  <Part title="From web pages to a robot arm" when="Ongoing">
    <p>Some small models are trained to use websites: look at the page, click, look again. If I put a robot arm behind a web page, does that practice help?</p>
    <p>The plan: take two versions of the same 2B model, one of them trained on the web first. Give both the same robot lessons, then test them on groceries, tasks and page layouts they have never seen. After that, let the better one keep learning by trial and error, with RL.</p>
    <Strip items={[{ v: 'work/web2arm', r: 1.78, cap: 'the robot page. A script is clicking here, not a model yet' }]} h={400} />
  </Part>
</section>

<section id="robots">
  <h2>Robots</h2>
  <p class="lead">I don’t have a real robot yet, so all of this is in simulation.</p>

  <Part title="The arm that cheated in its dreams" when="November 2026" links={[['Read the post', '#/blog/so101'], ['Code', gh + 'so101-world-model']]}>
    <p>Practice wears out a real robot. So I trained a neural network to imagine what the robot’s next moment looks like, and let a policy practise inside that imagination.</p>
    <p>In the dream, it picked up the box every single time. The box rose 49 cm. In the simulator, the claw never got closer than 17 cm and the box never moved. The policy had found a spot where the dream wrongly felt contact, and it milked it.</p>
    <p>Three fixes worked together: a bit of fresh data, a penalty when the model is unsure, and a rule that you can’t hold a box from 6 cm away. The best run then picked it up for real <b>60%</b> of the time. The other two reached 30% and 5%, and both slipped back to zero, so it isn’t solved.</p>
    <Strip items={[
      { v: 'shots/arm-reach', r: 1.33, cap: 'early on: learning to reach' },
      { v: 'work/so101', r: 1.78, cap: 'then the cheat: dream on the left, simulator on the right' },
      { i: 'blog/so101/fig_cheat.png', r: 1.5, paper: true, cap: 'the moment it starts believing' },
    ]} />
  </Part>

  <Part title="Seeing in 16 by 16 pixels" when="November 2026">
    <p>I took Squint, a fast method for learning from tiny images, and gave it a longer job: put away a cube, then a can. It would reach the bin and refuse to let go of the cube.</p>
    <p>The algorithm had a ceiling on how much reward it could imagine, and the ceiling was too low for a long task. Finishing never looked better than holding on. Raising it took block stacking from 12% to 100%, one run each.</p>
    <p>With a hint about which object it’s on, three separate trainings solved <b>50, 54 and 59 of 64</b> test scenes. I also tried giving it a memory instead of the hint. It worked once and scored zero the second time, so I don’t count it.</p>
    <Strip items={[{ v: 'work/squint', r: 1, cap: 'the small square is all the robot sees' }]} h={360} />
  </Part>

  <Part title="Robot code, written by an agent" when="December 2026">
    <p>In the IMBench paper, an LLM picks the robot’s next move at every step. I have its scores for five of the tasks I tried: zero on four, and a perfect score on domino. I thought: these models are much better at writing code. So let one write the controller once, and then leave.</p>
    <p>I built a sandbox around a Claude agent. It gets the task, 12 practice runs, and no way to see the answers. Nobody edits its code. Then I test the code on 50 new starts with no LLM running.</p>
    <Tests />
    <p>That’s 12 of the 35 tasks so far. To be fair to the paper: my code is told where the objects are, and its learned policies only see cameras.</p>
    <Strip items={[{ v: 'work/imbench', r: 1.33, cap: 'edge slide, bounce intercept and mass sort' }]} h={360} />
  </Part>

  <Part title="Teaching a humanoid my cricket shots" when="December 2026" links={[['Code', gh + 'cricket-g1']]}>
    <p>I stood in my room with a plastic bat and filmed myself playing a pull, a straight drive and a cover drive. One model turned the video into 3D motion, another mapped my body onto a Unitree G1, and then PPO had to make it work with real physics.</p>
    <p>First it only learned to copy me. Then I added a ball. At one point it found a wrist flick that scored well and looked nothing like cricket, so I closed that loophole.</p>
    <p>Now one policy plays all three shots. It hit <b>all 128 test balls</b> on each one and never fell. The balls are slow, about 18 km/h, and it’s told exactly where the ball is.</p>
    <Strip items={[
      { v: 'shots/phone', r: 0.5625, cap: 'me, my room, my phone' },
      { v: 'shots/g1-start', r: 1.33, cap: 'learning to copy: the green ghost is my motion' },
      { v: 'work/cricket', r: 0.8, cap: 'the trained policy, rendered in Blender' },
    ]} h={400} />
  </Part>

  <Part title="Steering a robot’s imagination" when="December 2026" links={[['Code', gh + 'rl-wams'], ['The LoRN paper', 'https://arxiv.org/abs/2611.23628']]}>
    <p>Some robot models imagine a short video of what happens next, together with the moves. They start from random noise and clean it up step by step. In a paper called LoRN, the big model stays frozen and a small RL network picks the noise it starts from. I tried a small version of that on free Kaggle GPUs.</p>
    <p>There are three identical bowls, and the robot has to put the front one on the plate. On 100 new tables the model normally solves 34. With the noise picked by RL it solved <b>73</b>.</p>
    <p>But does the network look at the table, or did it just find a lucky noise? I blindfolded it to check. In this training it dropped from 73 to 57. In an earlier one it made no difference, 61 both times. So I can’t say yet. It’s one task, and the code was written with Claude Code.</p>
    <Strip items={[
      { v: 'work/rl-wams', r: 0.8, cap: 'same table, two starting noises. The ring marks the right bowl' },
      { i: 'work/rl-wams-diagram.jpg', r: 1.78, cap: 'only the small network learns' },
    ]} h={400} />
  </Part>

  <Part title="Side quests" when="">
    <p>Smaller things I tried along the way.</p>
    <Strip items={[
      { v: 'shots/tracked', r: 0.5625, cap: 'tracking the ball and my racket from a phone video' },
      { v: 'shots/switch', r: 1.33, cap: 'changing the goal while the arm is moving (scripted)' },
      { v: 'shots/two-bugs', r: 1.78, cap: 'Claude’s robot code, before and after it fixed its own bugs' },
    ]} h={330} />
  </Part>
</section>

<section id="writing">
  <h2>Writing</h2>
  <p class="lead">The long versions, with the failures left in.</p>
  <ul>
    <li><a href="#/blog/so101">Training a robot arm inside a world model, and catching it cheating</a><span>8 November 2026</span></li>
    <li><a href="#/blog/dreamdesk">DreamDesk: an agent that learns a model of an app it has never seen</a><span>8 November 2026</span></li>
    <li><a href="#/blog/computer-use">Where should an agent click? A small grounder, and when to trust the accessibility tree</a><span>18 October 2026</span></li>
  </ul>
</section>

<section id="experience">
  <h2>Experience</h2>
  <Part title="Elevar Sports" when="Agentic AI and automation intern, June to November 2026">
    <p>I built 50+ n8n workflows that run a sports brand’s order operations end to end: failed deliveries, reships and claims. A person signs off before anything that can’t be undone.</p>
    <p>I also shipped a customer-support chatbot on WhatsApp that’s live for two brands, and six games for marketing.</p>
    <Strip items={[{ i: 'shots/elevar-n8n-claims.jpg', r: 2.36, cap: 'one of the workflows: filing claims with couriers' }]} h={330} />
  </Part>
  <Part title="4Seer Technologies" when="Software engineering intern, May to July 2026">
    <p>I delivered two tested FastAPI services and ran release testing for an Australian client’s connectivity platform.</p>
  </Part>
</section>

<section id="me">
  <h2>Off the screen</h2>
  <p class="lead">I captain VJTI’s table tennis team, and we won gold at Enthusia 2026. I also bowl, play the piano, and eat a lot of dosa.</p>
  <Strip items={[
    { v: 'me/tt', r: 1.6, cap: 'the other kind of rally' },
    { i: 'me/medal.jpg', r: 0.8, cap: 'gold at Enthusia 2026' },
    { v: 'me/cricket', r: 0.8, cap: 'bowling in the park' },
    { i: 'me/dosa-1.jpg', r: 1, cap: 'cone dosas' },
    { i: 'me/food-kulcha.jpg', r: 1, cap: 'kulcha and chole' },
  ]} h={300} />
</section>

<style>
  section { max-width: 1160px; margin: 0 auto; padding: 0 var(--pad); }
  .intro { display: grid; grid-template-columns: minmax(0, 1fr) 230px; gap: clamp(24px, 7vw, 100px); align-items: center; padding-top: 48px; }
  .intro img { width: 100%; aspect-ratio: 0.92; object-fit: cover; border-radius: 3px; }
  h1 { font-size: clamp(2.5rem, 5vw, 3.7rem); font-weight: 500; }
  .intro p { margin-top: 14px; max-width: 34em; font-size: 1.27rem; line-height: 1.5; }
  .intro .links { display: flex; gap: 24px; font-size: 1.1875rem; }
  section:not(.intro) { padding-top: 104px; }
  h2 { font-size: clamp(2.1rem, 4vw, 2.9rem); padding-bottom: 12px; border-bottom: 1px solid var(--text); }
  .lead { margin-top: 18px; font-size: 1.35rem; line-height: 1.45; max-width: 30em; }
  .small { font-size: 1.05rem; color: var(--soft); }
  b { font-weight: 650; }
  ul { list-style: none; margin: 26px 0 0; padding: 0; }
  li { display: flex; justify-content: space-between; gap: 6px 30px; padding: 15px 0; border-bottom: 1px solid var(--line); font-size: 1.25rem; line-height: 1.35; }
  li span { color: var(--soft); font-style: italic; font-size: 1.1rem; white-space: nowrap; }
  @media (max-width: 760px) { .intro { grid-template-columns: 1fr; } .intro img { width: 150px; order: -1; } li { flex-direction: column; } section:not(.intro) { padding-top: 80px; } }
</style>
