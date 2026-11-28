import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight, Check, Cpu } from 'lucide-react'
import { portfolio } from '../data/portfolio'

export function SkillsArsenal() {
  const [selected, setSelected] = useState(0)
  const reduced = useReducedMotion()
  const skill = portfolio.skills[selected]
  return (
    <section id="arsenal" className="arsenal scene" aria-labelledby="arsenal-title">
      <div className="scene-run arsenal-run">
        <div className="scene-panel">
          <div className="panel-content arsenal-content">
            <div className="chapter-kicker"><span>04</span> SELECT YOUR LOADOUT <i /> PRODUCTION-TESTED</div>
            <div className="arsenal-layout">
              <div className="arsenal-selection">
                <h2 id="arsenal-title">NO CHEAT<br /><em>CODES.</em></h2>
                <p className="scene-description">Just the right tools.<br />And the experience to use them.</p>
                <div className="arsenal-tabs" role="tablist" aria-label="Engineering specializations" aria-orientation="vertical">
                  {portfolio.skills.map((item, index) => (
                    <button key={item.id} id={`tab-${item.id}`} role="tab" aria-selected={selected === index} aria-controls="skill-panel" tabIndex={selected === index ? 0 : -1}
                      onClick={() => setSelected(index)} onMouseEnter={() => setSelected(index)}
                      onKeyDown={(event) => {
                        if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
                          event.preventDefault()
                          const length = portfolio.skills.length
                          const next = event.key === 'Home' ? 0 : event.key === 'End' ? length - 1 : (selected + (event.key === 'ArrowDown' ? 1 : length - 1)) % length
                          setSelected(next)
                          document.getElementById(`tab-${portfolio.skills[next].id}`)?.focus()
                        }
                      }}>
                      <span className="tab-index">{item.number}</span><span>{item.title}</span><ArrowUpRight size={18} />
                    </button>
                  ))}
                </div>
              </div>
              <div id="skill-panel" role="tabpanel" aria-labelledby={`tab-${skill.id}`} tabIndex={0} className="skill-panel">
                <div className="panel-status"><span><i /> {skill.code}</span><Cpu size={19} /></div>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={skill.id} initial={{ opacity: 0, x: reduced ? 0 : 25 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: reduced ? 0 : -15 }} transition={{ duration: .2 }}>
                    <div className="skill-symbol" aria-hidden="true">{skill.symbol}<span /><span /></div>
                    <span className="equipment-label">EQUIPPED / {skill.number}</span>
                    <h3>{skill.title}</h3>
                    <p>{skill.description}</p>
                    <ul className="skill-tags">{skill.items.map(item => <li key={item}>{item}</li>)}</ul>
                    <div className="skill-evidence"><Check size={16} /><span>{skill.evidence}</span></div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
          <span className="district-caption" aria-hidden="true">DOWNTOWN / THE SYSTEMS DISTRICT</span>
        </div>
      </div>
      <footer id="contact" className="contact-finale scene-run">
        <div className="scene-panel">
          <div className="panel-content contact-inner">
            <div className="chapter-kicker"><span>END OF THE ROAD</span> START OF SOMETHING GOOD.</div>
            <p className="contact-kicker">YOUR NEXT BIG IDEA STARTS HERE.</p>
            <h2 className="neon-title">LET’S BUILD<br /><span>SOMETHING.</span><ArrowUpRight aria-hidden="true" /></h2>
            <a className="contact-email" href={`mailto:${portfolio.email}`}>{portfolio.email}<ArrowUpRight size={22} /></a>
            <div className="social-links">
              <a href={portfolio.github} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={17} /></a>
              <a href={portfolio.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={17} /></a>
              <a href={portfolio.resume} target="_blank" rel="noopener noreferrer" download>Download resume <ArrowUpRight size={17} /></a>
            </div>
            <div className="closing-line">© {new Date().getFullYear()} HARSHIT MUHAL <span>THE CITY IS FICTION. THE IMPACT ISN’T.</span></div>
          </div>
        </div>
      </footer>
    </section>
  )
}
