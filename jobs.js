import {DatabaseSync} from 'node:sqlite';
const types=['Full-time','Contract','Part-time'];
const fields=(input,key,max)=>{const value=input?.[key];if(typeof value!=='string'||!value.trim()||value.length>max)throw Error('Invalid '+key);return value.trim()};
export class JobStore{
 constructor(path='jobs.sqlite'){
  this.db=new DatabaseSync(path);this.db.exec(`PRAGMA foreign_keys=ON;PRAGMA busy_timeout=5000;
   CREATE TABLE IF NOT EXISTS jobs(id INTEGER PRIMARY KEY,title TEXT NOT NULL,company TEXT NOT NULL,location TEXT NOT NULL,type TEXT NOT NULL,description TEXT NOT NULL,active INTEGER NOT NULL DEFAULT 1,created_at TEXT NOT NULL);
   CREATE TABLE IF NOT EXISTS applications(id INTEGER PRIMARY KEY,job_id INTEGER NOT NULL REFERENCES jobs(id),name TEXT NOT NULL,email TEXT NOT NULL,cover TEXT NOT NULL,created_at TEXT NOT NULL,UNIQUE(job_id,email));`);
  const add=this.db.prepare('INSERT OR IGNORE INTO jobs(id,title,company,location,type,description,created_at) VALUES(?,?,?,?,?,?,?)');
  // Fictional companies and vacancies for portfolio simulation.
  const seed=[
   [1,'Full Stack Developer','Northline Labs','Dubai','Full-time','Build accessible interfaces and database-backed services.'],
   [2,'Backend Engineer','Orbit Studio','Remote','Contract','Develop REST endpoints, validation, and automated tests.'],
   [3,'React Developer','Dune Digital','Abu Dhabi','Full-time','Create responsive and maintainable component-based applications.'],
   [4,'QA Automation Engineer','Northline Labs','Dubai','Part-time','Write test suites and improve software delivery workflows.']
  ];for(const row of seed)add.run(...row,'2026-01-01T00:00:00.000Z');
 }
 search({q='',location='',type='',page=1}={}){
   if(typeof q!=='string'||q.length>100||typeof location!=='string'||location.length>100||(type&&!types.includes(type))||!Number.isInteger(page)||page<1||page>10000)throw Error('Invalid search');
   const escape=s=>'%'+s.replace(/[!%_]/g,c=>'!'+c)+'%';
   return this.db.prepare(`SELECT * FROM jobs WHERE active=1 AND (title LIKE ? ESCAPE '!' OR company LIKE ? ESCAPE '!' OR description LIKE ? ESCAPE '!') AND location LIKE ? ESCAPE '!' AND (?='' OR type=?) ORDER BY id DESC LIMIT 20 OFFSET ?`).all(escape(q),escape(q),escape(q),escape(location),type,type,(page-1)*20);
 }
 create(input){
   const title=fields(input,'title',100),company=fields(input,'company',100),location=fields(input,'location',100),type=fields(input,'type',30),description=fields(input,'description',3000);
   if(!types.includes(type))throw Error('Invalid type');
   return {id:Number(this.db.prepare('INSERT INTO jobs(title,company,location,type,description,created_at) VALUES(?,?,?,?,?,?)').run(title,company,location,type,description,new Date().toISOString()).lastInsertRowid)};
 }
 apply(id,input){
   const name=fields(input,'name',100),email=fields(input,'email',254).toLowerCase(),cover=fields(input,'cover',2000);
   if(!/^\S+@\S+\.\S+$/.test(email))throw Error('Invalid email');
   // Conditional insert protects against application to closed or missing roles.
   try{
    const r=this.db.prepare('INSERT INTO applications(job_id,name,email,cover,created_at) SELECT id,?,?,?,? FROM jobs WHERE id=? AND active=1').run(name,email,cover,new Date().toISOString(),id);
    if(r.changes!==1)throw Error('Vacancy not available');
    return {id:Number(r.lastInsertRowid),status:'received-demo'};
   }catch(e){if(String(e.message).includes('UNIQUE'))throw Error('Already applied to this vacancy');throw e}
 }
 closeVacancy(id){return this.db.prepare('UPDATE jobs SET active=0 WHERE id=? AND active=1').run(id).changes===1}
 listApplications(id){return this.db.prepare('SELECT id,name,email,cover,created_at FROM applications WHERE job_id=? ORDER BY id DESC').all(id)}
 close(){this.db.close()}
}
