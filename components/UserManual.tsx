import React, { useState } from 'react';
import { Book, ChevronRight, AlertTriangle, Lightbulb, Info, FileText, CheckCircle2, Menu, ShieldAlert, Download, Image as ImageIcon, Table as TableIcon } from 'lucide-react';

// --- Helper Components for Documentation ---
const NoteBox = ({ children }: { children?: React.ReactNode }) => (
  <div className="bg-blue-500/10 border-l-4 border-blue-500 p-4 my-6 rounded-r-lg text-sm text-blue-200 shadow-sm">
    <div className="flex items-center gap-2 font-bold mb-1 text-blue-400 uppercase tracking-wider text-xs"><Info className="w-4 h-4"/> หมายเหตุ (Note)</div>
    <div className="leading-relaxed opacity-90 font-light">{children}</div>
  </div>
);

const WarningBox = ({ children }: { children?: React.ReactNode }) => (
  <div className="bg-red-500/10 border-l-4 border-red-500 p-4 my-6 rounded-r-lg text-sm text-red-200 shadow-sm">
    <div className="flex items-center gap-2 font-bold mb-1 text-red-400 uppercase tracking-wider text-xs"><AlertTriangle className="w-4 h-4"/> คำเตือน (Warning)</div>
    <div className="leading-relaxed opacity-90 font-light">{children}</div>
  </div>
);

const TipBox = ({ children }: { children?: React.ReactNode }) => (
  <div className="bg-emerald-500/10 border-l-4 border-emerald-500 p-4 my-6 rounded-r-lg text-sm text-emerald-200 shadow-sm">
    <div className="flex items-center gap-2 font-bold mb-1 text-emerald-400 uppercase tracking-wider text-xs"><Lightbulb className="w-4 h-4"/> เคล็ดลับ (Tip)</div>
    <div className="leading-relaxed opacity-90 font-light">{children}</div>
  </div>
);

const Step = ({ num, text }: { num: number, text: string }) => (
    <div className="flex gap-4 mb-4 items-start group">
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-800 border border-slate-600 text-cyan-400 flex items-center justify-center text-sm font-bold font-mono group-hover:bg-cyan-600 group-hover:text-white group-hover:border-cyan-400 transition-all shadow-lg">
            {num}
        </div>
        <div className="text-slate-300 text-sm leading-7 pt-0.5 group-hover:text-slate-200 transition-colors">{text}</div>
    </div>
);

const ImagePlaceholder = ({ caption }: { caption: string }) => (
  <div className="my-8 border-2 border-dashed border-slate-700 bg-black/20 rounded-xl p-8 flex flex-col items-center justify-center text-slate-500 hover:border-slate-500 transition-colors group">
    <div className="w-16 h-16 bg-slate-800/50 rounded-2xl mb-4 flex items-center justify-center group-hover:bg-slate-700/50 transition-colors">
        <ImageIcon className="w-8 h-8 text-slate-600 group-hover:text-cyan-500 transition-colors" />
    </div>
    <span className="font-mono text-xs text-center text-slate-400">[ภาพประกอบ: {caption}]</span>
  </div>
);

const UserManual: React.FC = () => {
  const [activeChapter, setActiveChapter] = useState(0);

  const chapters = [
    { title: "หน้าปก & ข้อมูลเอกสาร", id: "cover" },
    { title: "บทที่ 1: ภาพรวมระบบ QUANT LAB", id: "ch1" },
    { title: "บทที่ 2: การเริ่มต้นใช้งาน (Getting Started)", id: "ch2" },
    { title: "บทที่ 3: Workspace & Projects", id: "ch3" },
    { title: "บทที่ 4: Data Manager (การจัดการข้อมูล)", id: "ch4" },
    { title: "บทที่ 5: Statistics Lab (วิเคราะห์สถิติ)", id: "ch5" },
    { title: "บทที่ 6: Strategy Builder (การสร้างกลยุทธ์)", id: "ch6" },
    { title: "บทที่ 7: Money Management (บริหารเงินทุน)", id: "ch7" },
    { title: "บทที่ 8: Backtest Runner (การทดสอบย้อนหลัง)", id: "ch8" },
    { title: "บทที่ 9: Results Dashboard (แผงควบคุมผลลัพธ์)", id: "ch9" },
    { title: "บทที่ 10: Scenario Lab (ห้องปฏิบัติการจำลอง)", id: "ch10" },
    { title: "บทที่ 11: Quantum Lab (Optimization)", id: "ch11" },
    { title: "บทที่ 12: Real-time Results", id: "ch12" },
    { title: "บทที่ 13: Report Studio (การสร้างรายงาน AI)", id: "ch13" },
    { title: "บทที่ 14: Audit & Compliance", id: "ch14" },
    { title: "บทที่ 15: Troubleshooting & FAQ", id: "ch15" },
    { title: "ภาคผนวก A: Glossary", id: "appendix_a" },
  ];

  const scrollTo = (id: string, index: number) => {
    setActiveChapter(index);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="flex h-[calc(100vh-120px)] animate-fade-in gap-6">
      
      {/* Sidebar TOC */}
      <div className="w-80 hidden lg:block overflow-y-auto glass-panel rounded-xl border border-white/5 h-full flex-shrink-0 bg-[#0f172a]/95 backdrop-blur-xl flex flex-col">
        <div className="p-5 sticky top-0 bg-[#0f172a] z-10 border-b border-white/10 shadow-lg">
            <div className="flex items-center gap-3 text-cyan-400">
                <Book className="w-5 h-5" />
                <h3 className="font-bold text-sm uppercase tracking-wider">สารบัญ (Table of Contents)</h3>
            </div>
        </div>
        <ul className="p-3 space-y-1 flex-1">
          {chapters.map((ch, idx) => (
            <li key={ch.id}>
              <button
                onClick={() => scrollTo(ch.id, idx)}
                className={`w-full text-left px-4 py-3 rounded-lg text-xs transition-all flex items-center justify-between group ${activeChapter === idx ? 'bg-cyan-500/10 text-cyan-300 font-bold border border-cyan-500/20 shadow-[inset_3px_0_0_0_#06b6d4]' : 'text-slate-400 hover:bg-white/5 hover:text-white border border-transparent'}`}
              >
                <span className="truncate pr-2">{ch.title}</span>
                {activeChapter === idx && <ChevronRight className="w-3 h-3 flex-shrink-0" />}
              </button>
            </li>
          ))}
        </ul>
        <div className="p-4 border-t border-white/10 text-[10px] text-slate-500 text-center">
            v3.0.2 Manual (Interactive)
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto glass-panel rounded-xl border border-white/5 h-full custom-scrollbar bg-[#0f172a]/50 relative scroll-smooth">
        <div className="max-w-4xl mx-auto p-8 md:p-16 pb-40">

          {/* Cover */}
          <section id="cover" className="min-h-[800px] flex flex-col justify-center items-center text-center border-b border-white/10 pb-12 mb-20 relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.08),transparent_60%)] pointer-events-none"></div>
            
            <div className="mb-10 p-8 rounded-3xl bg-gradient-to-br from-slate-800 to-black border border-white/10 shadow-[0_0_60px_rgba(6,182,212,0.15)] relative">
                <div className="absolute inset-0 bg-cyan-500/10 blur-xl rounded-3xl"></div>
                <Book className="w-24 h-24 text-cyan-400 relative z-10" />
            </div>
            
            <h1 className="text-5xl md:text-7xl font-black text-white mb-6 tracking-tight leading-tight">
                คู่มือการใช้งาน<br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600">QUANT LAB SYSTEM</span>
            </h1>
            <p className="text-xl text-slate-400 font-mono mb-16 tracking-widest uppercase">Professional Quantitative Research Platform</p>
            
            <div className="grid grid-cols-2 gap-px bg-white/10 rounded-2xl overflow-hidden border border-white/10 w-full max-w-lg">
               <div className="bg-[#0f172a] p-4 flex flex-col">
                   <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">System Version</span>
                   <span className="text-white font-mono">v3.0.2 (Stable)</span>
               </div>
               <div className="bg-[#0f172a] p-4 flex flex-col">
                   <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Manual Version</span>
                   <span className="text-white font-mono">2025.1.0-REV-A</span>
               </div>
               <div className="bg-[#0f172a] p-4 flex flex-col">
                   <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Last Updated</span>
                   <span className="text-white font-mono">{new Date().toLocaleDateString('th-TH')}</span>
               </div>
               <div className="bg-[#0f172a] p-4 flex flex-col">
                   <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Author</span>
                   <span className="text-cyan-400 font-mono">QA Team</span>
               </div>
            </div>
            
            <div className="mt-16 max-w-2xl text-left">
                <WarningBox>
                <strong>ข้อจำกัดความรับผิดชอบ (Important Disclaimer):</strong><br/>
                เอกสารนี้จัดทำขึ้นเพื่อประกอบการใช้งานระบบวิจัยเชิงปริมาณ (Quantitative Research) เท่านั้น ระบบไม่มีวัตถุประสงค์เพื่อการพนัน การเสี่ยงโชค หรือการันตีผลตอบแทนทางการเงิน ผู้ใช้งานควรใช้วิจารณญาณและปฏิบัติตามกฎหมายที่เกี่ยวข้องอย่างเคร่งครัด
                </WarningBox>
            </div>
          </section>

          {/* Chapters Content */}
          <article className="prose prose-invert prose-slate max-w-none space-y-32">
            
            {/* บทที่ 1 */}
            <section id="ch1" className="scroll-mt-32">
              <h2 className="text-4xl font-black text-white mb-10 pb-6 border-b border-white/10 flex items-center gap-6">
                <span className="text-8xl text-white/5 absolute -left-12 -top-10 font-sans select-none pointer-events-none">01</span>
                ภาพรวมระบบ (Overview)
              </h2>
              <div className="space-y-8 text-slate-300">
                  <p className="text-lg leading-relaxed font-light">
                    **QUANT LAB** คือแพลตฟอร์มซอฟต์แวร์ระดับองค์กร (Enterprise-Grade) ที่ถูกออกแบบมาเพื่อนักวิเคราะห์ข้อมูล (Data Analysts) และนักวิจัยเชิงปริมาณ (Quants) โดยเฉพาะ มีวัตถุประสงค์หลักในการทดสอบสมมติฐานทางสถิติย้อนหลัง (Backtesting) บนข้อมูลสลากกินแบ่งรัฐบาล เพื่อค้นหารูปแบบ (Pattern Recognition) และประเมินความเสี่ยง (Risk Assessment) อย่างเป็นระบบ
                  </p>
                  
                  <ImagePlaceholder caption="หน้าจอ Dashboard หลักของระบบแสดงภาพรวมกราฟและเมนูคำสั่ง" />

                  <h3 className="text-2xl font-bold text-white mt-12 mb-6">หลักการออกแบบ (Design Philosophy)</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="bg-white/5 p-6 rounded-2xl border border-white/5 hover:border-cyan-500/30 transition-colors">
                          <h4 className="text-cyan-400 font-bold mb-3 flex items-center gap-2"><CheckCircle2 className="w-5 h-5"/> Correctness</h4>
                          <p className="text-sm font-light">ข้อมูลต้องถูกต้องแม่นยำ 100% ปราศจาก Look-ahead Bias (การรู้อนาคตล่วงหน้า) ในการทดสอบทุกขั้นตอน</p>
                      </div>
                      <div className="bg-white/5 p-6 rounded-2xl border border-white/5 hover:border-purple-500/30 transition-colors">
                          <h4 className="text-purple-400 font-bold mb-3 flex items-center gap-2"><ShieldAlert className="w-5 h-5"/> Safety First</h4>
                          <p className="text-sm font-light">มีระบบ Money Management และ Risk Guard คอยเตือนความเสี่ยงตลอดเวลาเพื่อป้องกันการสูญเสียเงินต้น</p>
                      </div>
                      <div className="bg-white/5 p-6 rounded-2xl border border-white/5 hover:border-emerald-500/30 transition-colors">
                          <h4 className="text-emerald-400 font-bold mb-3 flex items-center gap-2"><FileText className="w-5 h-5"/> Transparency</h4>
                          <p className="text-sm font-light">เปิดเผย Logic การคำนวณและที่มาของข้อมูลทั้งหมด (Open Methodology) สามารถตรวจสอบย้อนหลังได้</p>
                      </div>
                  </div>
              </div>
            </section>

            {/* บทที่ 2 */}
            <section id="ch2" className="scroll-mt-32">
              <h2 className="text-4xl font-black text-white mb-10 pb-6 border-b border-white/10 flex items-center gap-6">
                <span className="text-8xl text-white/5 absolute -left-12 -top-10 font-sans select-none pointer-events-none">02</span>
                การเริ่มต้นใช้งาน (Getting Started)
              </h2>
              
              <div className="mb-8">
                  <h3 className="text-xl font-bold text-white mb-4">วัตถุประสงค์</h3>
                  <p className="text-slate-400 font-light">เพื่อให้ผู้ใช้งานเข้าใจกระบวนการเข้าสู่ระบบอย่างถูกต้อง และยอมรับข้อตกลงความเสี่ยง (Risk Acknowledgment) ก่อนเริ่มใช้งานฟังก์ชันใดๆ</p>
              </div>

              <div className="bg-slate-900/50 p-8 rounded-3xl border border-white/10">
                  <h4 className="font-bold text-cyan-400 mb-6 uppercase tracking-widest text-sm">ขั้นตอนการปฏิบัติ (Walkthrough)</h4>
                  <Step num={1} text="เข้าสู่หน้าเว็บไซต์หลัก ระบบจะแสดงหน้าต่าง 'SYSTEM DISCLAIMER' (สีเข้มทึบ) บังหน้าจอทั้งหมด" />
                  <Step num={2} text="อ่านข้อตกลงและเงื่อนไขความเสี่ยงทั้ง 5 ข้ออย่างละเอียด เพื่อทำความเข้าใจขอบเขตการใช้งาน" />
                  <Step num={3} text="คลิกที่กล่อง Checkbox 'ข้าพเจ้ายอมรับเงื่อนไขและเข้าใจความเสี่ยง (I Acknowledge)' จนปรากฏเครื่องหมายถูกสีเขียว" />
                  <Step num={4} text="สังเกตปุ่ม 'INITIALIZE LAB' ด้านล่างจะเปลี่ยนสถานะจากสีเทาเป็นสีไล่เฉด (Gradient Blue)" />
                  <Step num={5} text="กดปุ่ม 'INITIALIZE LAB' เพื่อปลดล็อคและเข้าสู่หน้า Dashboard หลัก" />
              </div>

              <ImagePlaceholder caption="หน้าต่าง Disclaimer Gate ที่ผู้ใช้ต้องกดยอมรับเงื่อนไข" />
              
              <NoteBox>
                <strong>Security Feature:</strong> หากท่านไม่ยอมรับเงื่อนไข ระบบจะไม่อนุญาตให้เข้าถึงฟังก์ชันใดๆ ทั้งสิ้น และหน้าจอจะถูกล็อคไว้ที่หน้านี้เพื่อความปลอดภัย (Hard Lock)
              </NoteBox>
            </section>

            {/* บทที่ 4 */}
            <section id="ch4" className="scroll-mt-32">
              <h2 className="text-4xl font-black text-white mb-10 pb-6 border-b border-white/10 flex items-center gap-6">
                <span className="text-8xl text-white/5 absolute -left-12 -top-10 font-sans select-none pointer-events-none">04</span>
                Data Manager (การจัดการข้อมูล)
              </h2>
              
              <div className="mb-8">
                  <h3 className="text-xl font-bold text-white mb-4">วัตถุประสงค์</h3>
                  <p className="text-slate-400 font-light">
                      จัดการฐานข้อมูลผลรางวัลย้อนหลัง (Historical Data) ซึ่งเป็นวัตถุดิบสำคัญที่สุดในการทำ Backtest รองรับทั้งการโหลดข้อมูลมาตรฐานและการนำเข้าไฟล์ส่วนตัว
                  </p>
              </div>

              <h3 className="text-lg font-bold text-white mt-12 mb-4 flex items-center gap-2"><TableIcon className="w-5 h-5 text-purple-400"/> โครงสร้างไฟล์นำเข้า (CSV Schema)</h3>
              <p className="text-slate-400 mb-4 text-sm">หากต้องการนำเข้าข้อมูลเอง ต้องเตรียมไฟล์ `.csv` (UTF-8 Encoded) โดยมีโครงสร้างคอลัมน์ดังนี้:</p>
              
              <div className="overflow-x-auto mb-6 rounded-xl border border-white/10">
                <table className="w-full text-left text-sm text-slate-300">
                    <thead className="bg-white/5 text-white font-bold uppercase text-xs tracking-wider">
                        <tr>
                            <th className="p-4">Column Name</th>
                            <th className="p-4">Type</th>
                            <th className="p-4">Example</th>
                            <th className="p-4">Description</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 bg-black/20">
                        <tr>
                            <td className="p-4 font-mono text-cyan-300">date</td>
                            <td className="p-4">String</td>
                            <td className="p-4">2024-02-01</td>
                            <td className="p-4">วันที่ออกผล (YYYY-MM-DD เท่านั้น)</td>
                        </tr>
                        <tr>
                            <td className="p-4 font-mono text-cyan-300">first6</td>
                            <td className="p-4">String</td>
                            <td className="p-4">060456</td>
                            <td className="p-4">รางวัลที่ 1 (ต้องครบ 6 หลัก มี 0 นำหน้า)</td>
                        </tr>
                        <tr>
                            <td className="p-4 font-mono text-cyan-300">last2</td>
                            <td className="p-4">String</td>
                            <td className="p-4">09</td>
                            <td className="p-4">เลขท้าย 2 ตัว (ต้องครบ 2 หลัก)</td>
                        </tr>
                    </tbody>
                </table>
              </div>

              <h3 className="text-lg font-bold text-white mt-8 mb-6">ขั้นตอนการใช้งาน (Workflows)</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-white/5 p-6 rounded-2xl border border-white/5">
                      <h4 className="font-bold text-emerald-400 mb-4">A. โหลดข้อมูลมาตรฐาน (แนะนำ)</h4>
                      <Step num={1} text="ไปที่แถบเมนู 'Data Manager' ทางซ้ายมือ" />
                      <Step num={2} text="กดปุ่ม 'LOAD STANDARD DATASET (1992-2026)' สีเข้ม" />
                      <Step num={3} text="รอแถบสถานะ Loading ประมาณ 1-2 วินาที" />
                      <Step num={4} text="ตรวจสอบมุมขวาบน 'Current Database Status' ต้องแสดงจำนวน > 700 Draws" />
                  </div>
                  <div className="bg-white/5 p-6 rounded-2xl border border-white/5">
                      <h4 className="font-bold text-purple-400 mb-4">B. นำเข้าไฟล์ส่วนตัว (Custom Import)</h4>
                      <Step num={1} text="เตรียมไฟล์ .csv หรือ .txt ตามโครงสร้างที่กำหนด" />
                      <Step num={2} text="คลิกพื้นที่กรอบประ 'Drag & Drop or Click to Browse'" />
                      <Step num={3} text="เลือกไฟล์จากเครื่องคอมพิวเตอร์" />
                      <Step num={4} text="ระบบจะตรวจสอบความถูกต้อง (Validation) และแสดงข้อความ 'Successfully imported X records'" />
                  </div>
              </div>

              <div className="mt-8">
                  <h4 className="font-bold text-red-400 mb-3 text-sm uppercase tracking-wider">Common Errors (ปัญหาที่พบบ่อย)</h4>
                  <ul className="space-y-3 text-sm text-slate-300 bg-red-900/10 p-6 rounded-xl border border-red-500/20">
                      <li className="flex items-start gap-3"><AlertTriangle className="w-4 h-4 text-red-500 mt-0.5"/> <strong>Invalid Date Format:</strong> วันที่ในไฟล์ไม่ใช่ YYYY-MM-DD (เช่น 01/02/2567 ใช้ไม่ได้ ต้องเป็น 2024-02-01)</li>
                      <li className="flex items-start gap-3"><AlertTriangle className="w-4 h-4 text-red-500 mt-0.5"/> <strong>Missing Leading Zeros:</strong> เลขรางวัลหลักเดียวไม่ได้เติม 0 (เช่น '9' ผิด, ต้องเป็น '09')</li>
                  </ul>
              </div>
            </section>

            {/* บทที่ 6 */}
            <section id="ch6" className="scroll-mt-32">
              <h2 className="text-4xl font-black text-white mb-10 pb-6 border-b border-white/10 flex items-center gap-6">
                <span className="text-8xl text-white/5 absolute -left-12 -top-10 font-sans select-none pointer-events-none">06</span>
                Strategy Builder (การสร้างกลยุทธ์)
              </h2>
              
              <div className="mb-8">
                  <h3 className="text-xl font-bold text-white mb-4">วัตถุประสงค์</h3>
                  <p className="text-slate-400 font-light">
                      กำหนดตรรกะ (Logic) และพารามิเตอร์ (Parameters) ที่ระบบจะใช้ในการคัดเลือกตัวเลขเพื่อทำการทดสอบย้อนหลัง ถือเป็นหัวใจสำคัญของการวิจัย
                  </p>
              </div>

              <ImagePlaceholder caption="หน้าจอ Strategy Configuration สำหรับตั้งค่าพารามิเตอร์" />

              <h3 className="text-lg font-bold text-white mt-8 mb-6">คำอธิบายพารามิเตอร์ (Parameter Reference)</h3>
              <div className="overflow-x-auto rounded-xl border border-white/10">
                <table className="w-full text-left text-sm text-slate-300">
                    <thead className="bg-white/5 text-white font-bold">
                        <tr><th className="p-4 border-b border-white/10 w-1/4">Parameter</th><th className="p-4 border-b border-white/10 w-1/2">Description (คำอธิบาย)</th><th className="p-4 border-b border-white/10 w-1/4">Recommended</th></tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 bg-black/20">
                        <tr>
                            <td className="p-4 font-mono text-cyan-300 font-bold">Ranking Model</td>
                            <td className="p-4">อัลกอริทึมหลักในการให้คะแนนตัวเลข (เช่น Frequency=นับความถี่, Meta-Lite=วิเคราะห์หลายมิติ)</td>
                            <td className="p-4 text-emerald-400">Meta-Lite</td>
                        </tr>
                        <tr>
                            <td className="p-4 font-mono text-cyan-300 font-bold">Target Prize</td>
                            <td className="p-4">ประเภทรางวัลที่ต้องการทดสอบ (2D=เลขท้าย 2 ตัว, 3D=เลขท้าย 3 ตัว)</td>
                            <td className="p-4 text-emerald-400">2 Digits</td>
                        </tr>
                        <tr>
                            <td className="p-4 font-mono text-cyan-300 font-bold">Top-K</td>
                            <td className="p-4">จำนวนตัวเลขที่ระบบจะ "ซื้อ" ในแต่ละงวด (Top Ranked Candidates)</td>
                            <td className="p-4 text-emerald-400">10 - 25 ตัว</td>
                        </tr>
                        <tr>
                            <td className="p-4 font-mono text-cyan-300 font-bold">Position Size %</td>
                            <td className="p-4">สัดส่วนเงินลงทุนต่อ 1 หมายเลข เทียบกับเงินทุนทั้งหมด (Portfolio)</td>
                            <td className="p-4 text-emerald-400">0.2% - 0.5%</td>
                        </tr>
                        <tr>
                            <td className="p-4 font-mono text-cyan-300 font-bold">Lookback Window</td>
                            <td className="p-4">จำนวนงวดย้อนหลังที่นำมาใช้คำนวณค่าสถิติในแต่ละรอบ (Rolling Window)</td>
                            <td className="p-4 text-emerald-400">24 - 48 งวด</td>
                        </tr>
                    </tbody>
                </table>
              </div>

              <TipBox>
                <strong>Pro Tip:</strong> การตั้งค่า <em>Top-K</em> ที่ต่ำเกินไป (เช่น 5 ตัว) จะทำให้ Win Rate ต่ำมากและเกิด Drawdown สูง ส่วนการตั้งค่าที่สูงเกินไป (เช่น 60 ตัว) จะทำให้กำไรต่อรอบ (Profit per hit) น้อยจนไม่คุ้มค่าความเสี่ยง (Negative EV)
              </TipBox>
            </section>

            {/* บทที่ 7 */}
            <section id="ch7" className="scroll-mt-32">
              <h2 className="text-4xl font-black text-white mb-10 pb-6 border-b border-white/10 flex items-center gap-6">
                <span className="text-8xl text-white/5 absolute -left-12 -top-10 font-sans select-none pointer-events-none">07</span>
                Money Management (บริหารเงินทุน)
              </h2>
              
              <div className="mb-8">
                  <h3 className="text-xl font-bold text-white mb-4">วัตถุประสงค์</h3>
                  <p className="text-slate-400 font-light">
                      ใช้ระบบ <strong>Capital Management Officer</strong> ในการวางแผนการลงทุนหน้างานจริง (Forward Trading) โดยระบบจะทำหน้าที่เป็นผู้ช่วยตรวจสอบความเสี่ยง (Risk Auditor) ก่อนที่ท่านจะตัดสินใจ
                  </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                  <div className="bg-slate-900/50 p-8 rounded-3xl border border-white/10">
                      <h4 className="font-bold text-cyan-400 mb-6 uppercase tracking-widest text-sm">ขั้นตอนการใช้งาน (Workflow)</h4>
                      <Step num={1} text="ไปที่เมนู 'Capital Management Officer' (ไอคอนกระเป๋าเงิน)" />
                      <Step num={2} text="หากเข้าใช้งานครั้งแรก ให้ตั้งค่าเงินทุนเริ่มต้น (Initial Bankroll) และเลือก Risk Profile" />
                      <Step num={3} text="ระบบจะแสดงหน้าจอ 'New Trade Plan' ให้กรอกวันที่และจำนวนเงินต่อหน่วย (Unit Bet)" />
                      <Step num={4} text="กรอกชุดตัวเลขที่ท่านต้องการลงทุนในช่องต่างๆ (Reward 1, Top 3, Last 2 ฯลฯ)" />
                      <Step num={5} text="กดปุ่ม 'GENERATE PRE-TRADE PLAN' สีเทา เพื่อให้ระบบคำนวณ" />
                      <Step num={6} text="ตรวจสอบผลการคำนวณ หากผ่านเกณฑ์ ให้กด 'COMMIT & LOCK PLAN' เพื่อบันทึก" />
                  </div>
                  <div className="space-y-6">
                      <div className="bg-red-900/20 p-6 rounded-2xl border border-red-500/30">
                          <h4 className="font-bold text-red-400 mb-2 flex items-center gap-2"><ShieldAlert className="w-5 h-5"/> ระบบป้องกัน (Risk Guards)</h4>
                          <ul className="text-sm text-slate-300 space-y-3 mt-3">
                              <li><strong>1. Cooldown Rule:</strong> หากแพ้ติดต่อกัน 8 ครั้ง (Loss Streak &gt;= 8) ระบบจะบังคับลดเพดานความเสี่ยง (Max Risk Cap) ลง 50% ทันที</li>
                              <li><strong>2. Drawdown Guard:</strong> หากเงินทุนลดลงเกิน 30% จากจุดสูงสุด (ATH) ระบบจะจำกัดการลงทุนห้ามเกิน 2% ของพอร์ต</li>
                              <li><strong>3. Position Sizing Check:</strong> ระบบจะเตือนหากท่านลงเงินในเลขเดียวมากเกิน 1% ของพอร์ต</li>
                          </ul>
                      </div>
                      <ImagePlaceholder caption="หน้าจอแสดงสถานะ Drawdown และคำเตือนความเสี่ยง" />
                  </div>
              </div>

              <h3 className="text-lg font-bold text-white mt-8 mb-4">การปิดงวดบัญชี (Closing a Period)</h3>
              <p className="text-slate-400 mb-4 text-sm font-light">เมื่อผลรางวัลออก ท่านต้องกลับมาที่หน้านี้เพื่อกรอกผลรางวัลจริง:</p>
              <Step num={1} text="ในส่วน 'Active Trade Locked' ให้กรอกผลรางวัลที่ 1 และเลขท้าย 2 ตัว" />
              <Step num={2} text="ระบบจะคำนวณหากำไร/ขาดทุน (PnL) โดยอัตโนมัติ" />
              <Step num={3} text="กด 'CLOSE PERIOD & RECORD LOG' เพื่อบันทึกผลลงใน Audit Trail" />
              
              <NoteBox>
                <strong>Audit Trail Integrity:</strong> ข้อมูลใน Trade Log ไม่สามารถลบหรือแก้ไขเฉพาะรายการที่ขาดทุนได้ (Tamper-Proof) เพื่อให้เห็นประสิทธิภาพการลงทุนที่แท้จริง (Real Equity Curve) หากต้องการล้างข้อมูลต้องทำการ Reset System ทั้งหมดเท่านั้น
              </NoteBox>
            </section>

            {/* บทที่ 13 */}
            <section id="ch13" className="scroll-mt-32">
              <h2 className="text-4xl font-black text-white mb-10 pb-6 border-b border-white/10 flex items-center gap-6">
                <span className="text-8xl text-white/5 absolute -left-12 -top-10 font-sans select-none pointer-events-none">13</span>
                Report Studio (รายงาน AI)
              </h2>
              
              <div className="mb-8">
                  <h3 className="text-xl font-bold text-white mb-4">วัตถุประสงค์</h3>
                  <p className="text-slate-400 font-light">
                      สร้างรายงานสรุปผลการวิจัยฉบับสมบูรณ์ (Executive Report) โดยใช้ปัญญาประดิษฐ์ (AI - Gemini 2.5) เพื่อแปลงตัวเลขสถิติให้เป็นภาษาที่เข้าใจง่าย พร้อมบทวิเคราะห์ความเสี่ยง
                  </p>
              </div>

              <div className="bg-white/5 p-8 rounded-3xl border border-white/10 flex flex-col md:flex-row gap-8 items-center">
                  <div className="flex-1 space-y-4">
                      <h4 className="font-bold text-purple-400 uppercase tracking-widest text-sm">ขั้นตอนการสร้างรายงาน</h4>
                      <Step num={1} text="ทำการรัน Backtest ในหน้า Results Dashboard ให้เสร็จสิ้นก่อน" />
                      <Step num={2} text="ไปที่เมนู 'AI Report Studio' ทางซ้ายมือ" />
                      <Step num={3} text="กดปุ่ม 'GENERATE INTELLIGENCE REPORT' (ต้องมีการเชื่อมต่ออินเทอร์เน็ต)" />
                      <Step num={4} text="รอระบบประมวลผลประมาณ 3-5 วินาที" />
                      <Step num={5} text="กดปุ่ม 'EXPORT PROTOCOL TO PDF' ที่ด้านล่างเพื่อบันทึกไฟล์" />
                  </div>
                  <div className="w-full md:w-1/3 flex justify-center">
                      <Download className="w-32 h-32 text-slate-700 animate-pulse" />
                  </div>
              </div>

              <h3 className="text-lg font-bold text-white mt-12 mb-4">ส่วนประกอบของรายงาน</h3>
              <ul className="space-y-4 text-slate-300 text-sm">
                  <li className="flex gap-4 p-4 bg-black/20 rounded-xl border border-white/5">
                      <div className="font-bold text-cyan-400 w-32 shrink-0">Executive Summary</div>
                      <div>บทสรุปผู้บริหาร เน้นภาพรวมกำไร/ขาดทุน และประสิทธิภาพของกลยุทธ์</div>
                  </li>
                  <li className="flex gap-4 p-4 bg-black/20 rounded-xl border border-white/5">
                      <div className="font-bold text-cyan-400 w-32 shrink-0">Methodology</div>
                      <div>อธิบายวิธีการทดสอบ (Walk-Forward) และพารามิเตอร์ที่ใช้ เพื่อยืนยันความน่าเชื่อถือ</div>
                  </li>
                  <li className="flex gap-4 p-4 bg-black/20 rounded-xl border border-white/5">
                      <div className="font-bold text-red-400 w-32 shrink-0">Risk Analysis</div>
                      <div>วิเคราะห์ความเสี่ยงสูงสุด (Max Drawdown) และช่วงเวลาที่พอร์ตเติบโตช้า (Stagnation Period)</div>
                  </li>
              </ul>
            </section>

            {/* ภาคผนวก */}
            <section id="appendix_a" className="scroll-mt-32 pt-20 border-t-2 border-dashed border-white/10">
              <h2 className="text-3xl font-bold text-white mb-10">ภาคผนวก A: คำศัพท์เทคนิค (Glossary)</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white/5 p-8 rounded-3xl border border-white/5 hover:bg-white/10 transition-colors">
                    <h3 className="font-bold text-cyan-400 mb-4 pb-2 border-b border-white/10">Metrics & Stats</h3>
                    <ul className="text-sm text-slate-300 space-y-4">
                        <li>
                            <strong className="text-white block mb-1">Drawdown (DD)</strong>
                            เปอร์เซ็นต์การลดลงของเงินทุนจากจุดสูงสุดเดิม (Peak) เป็นดัชนีวัดความเจ็บปวดของผู้ลงทุน
                        </li>
                        <li>
                            <strong className="text-white block mb-1">Profit Factor (PF)</strong>
                            สัดส่วนผลรวมกำไร (Gross Profit) หารด้วยผลรวมขาดทุน (Gross Loss) ค่าที่ &gt; 1.5 ถือว่าดี
                        </li>
                        <li>
                            <strong className="text-white block mb-1">Expected Value (EV)</strong>
                            ค่าคาดหวังกำไรต่อการลงทุน 1 หน่วยในระยะยาว
                        </li>
                    </ul>
                </div>
                <div className="bg-white/5 p-8 rounded-3xl border border-white/5 hover:bg-white/10 transition-colors">
                    <h3 className="font-bold text-purple-400 mb-4 pb-2 border-b border-white/10">System Logic</h3>
                    <ul className="text-sm text-slate-300 space-y-4">
                        <li>
                            <strong className="text-white block mb-1">Walk-Forward Analysis</strong>
                            เทคนิคการทดสอบโดยเลื่อนช่วงเวลาไปข้างหน้าเรื่อยๆ และใช้เฉพาะข้อมูลในอดีต ณ เวลานั้นๆ ในการตัดสินใจ (ห้ามใช้ข้อมูลอนาคต)
                        </li>
                        <li>
                            <strong className="text-white block mb-1">Mean Reversion</strong>
                            ทฤษฎีที่เชื่อว่าราคาสินทรัพย์หรือค่าสถิติจะเหวี่ยงกลับมาหาค่าเฉลี่ยเสมอเมื่อเวลาผ่านไป
                        </li>
                        <li>
                            <strong className="text-white block mb-1">Look-ahead Bias</strong>
                            ความผิดพลาดในการทดสอบโดยนำข้อมูลในอนาคตมาใช้คำนวณ ทำให้ผลลัพธ์ดีเกินจริง (Overfitting)
                        </li>
                    </ul>
                </div>
              </div>
            </section>

          </article>
          
          <div className="mt-32 pt-10 border-t border-white/10 text-center">
            <p className="text-slate-500 text-xs uppercase tracking-widest mb-3">&copy; 2025 QUANT LAB. All Rights Reserved.</p>
            <p className="text-[10px] text-slate-600 font-light">
                Research Only Protocol. Unauthorized reproduction prohibited.<br/>
                System ID: QL-DOC-2025-X1
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default UserManual;