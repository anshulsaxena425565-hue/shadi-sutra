const rituals=[
  ['Ganesh Puja',2,'Ganesh Sthapana','16','09:00','Temple Courtyard','Join us for the first aarti and prasad'],
  ['Sagai',3,'Sagai','16','12:00','Pearl Hall','Ring exchange followed by lunch'],
  ['Lagun',2,'Lagun & Tilak','16','17:00','Darbar Hall','Lagun Patrika and tilak, followed by dinner'],
  ['Bhaat',2,'Bhaat & Mayra','17','11:00','Rose Courtyard','With blessings from our maternal families'],
  ['Mehendi',1,'Mehendi','17','16:00','Lotus Courtyard','Henna, dholak and afternoon tea'],
  ['Haldi',2,'Haldi','18','10:00','Palace Gardens','Dress in sunshine yellow'],
  ['Sangeet',3,'Sangeet','18','19:00','Sheesh Mahal','A night of music, dance and dinner'],
  ['Sehra',2,'Sehrabandi','19','15:30','Royal Suite','Join the groom’s family for the sehra ceremony'],
  ['Baraat',3,'Baraat & Milni','19','17:30','Palace Gates','Welcome the wedding procession with us'],
  ['Varmala',0,'Varmala','19','18:30','Lotus Terrace','An exchange of garlands at sunset'],
  ['Wedding',0,'Shubh Vivah','19','19:30','Lakeside Mandap','Saat pheras around the sacred fire'],
  ['Vidaai',3,'Vidaai','20','05:00','Palace Gates','Bless us as we begin our life together'],
  ['Reception',3,'Reception','20','19:30','Grand Ballroom','Dinner and dancing under the stars']
]
export const pages=['Cover','Invitation',...rituals.map(r=>r[0]),'RSVP']
export const frames=[0,0,...rituals.map(r=>r[1]),3]
export const weddingPage=pages.indexOf('Wedding')
export const isEvent=i=>i>=2&&i<pages.length-1
export const pdfPages=omitted=>pages.map((_,i)=>i).filter(i=>!isEvent(i)||i===weddingPage||!omitted.includes(i))
export const suiteDefaults={
  prayer:'॥ श्री गणेशाय नमः ॥',familyA:'Smt. Kavita & Shri Rajesh Sharma',familyB:'Smt. Meera & Shri Sanjay Kapoor',
  invitation:'We invite you to celebrate the marriage of',
  farewell:'With love & gratitude',blessing:'Your presence will be our greatest blessing.',
  contact:'The Sharma & Kapoor families',phone:'',reply:'Kindly respond by 1 February 2027',
  events:rituals.map(([, ,title,day,time,hall,note])=>({title,date:'2027-02-'+day,time,hall,note,venue:'The Leela Palace',address:'Lake Pichola, Udaipur'})),
  omitted:[]
}
export const suiteFields=[
 [['prayer','Invocation'],['title','Cover heading'],['first','First name'],['second','Second name']],
 [['host','Opening line'],['invitation','Invitation message'],['familyA','First family'],['familyB','Second family']],
 ...pages.slice(2,-1).map(()=>[['title','Event name'],['date','Date'],['time','Time'],['hall','Hall or ceremony area'],['venue','Venue'],['address','Address'],['note','Schedule or dress code']]),
 [['farewell','Closing heading'],['blessing','Message'],['contact','RSVP contact'],['phone','Phone or email'],['reply','Reply by']]
]
export function drawSuite({lotus,data:d,side,line,ornament,script,serif,sans}){
  const format=date=>date?new Date(date+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}):''
  const pair=[d.first,d.second].filter(Boolean).join(' & ')
  const wedding=d.events[weddingPage-2]
  if(lotus&&side===0){
    line(d.prayer,346,44,550)
    ornament(422)
    line(d.title.toUpperCase(),500,36,540,sans)
    line(d.first,611,126,650,script)
    line('&',709,55,95,serif,'#a47735')
    line(d.second,808,126,650,script)
    line(format(wedding.date),937,50,630)
    line(wedding.venue,1016,34,620,sans)
  }else if(side===0){
    line(d.prayer,345,40,500,serif)
    line(d.title.toUpperCase(),433,33,540,sans)
    line(d.first,563,126,620,script)
    line('&',663,60,100,serif,'#aa7021')
    line(d.second,778,126,620,script)
    ornament(868)
    line(format(wedding.date).toUpperCase(),944,40,590)
    line(wedding.venue,1020,37,590)
  }else if(side===1){
    line(d.host,340,38,535)
    line(d.invitation,421,36,625)
    ornament(490)
    line(d.first,595,106,590,script)
    line(d.familyA,687,34,630)
    line('&',757,49,80,serif,'#aa7021')
    line(d.second,853,106,590,script)
    line(d.familyB,948,34,610)
    ornament(1020)
  }else if(side===pages.length-1){
    line(d.farewell,390,97,565,script)
    line(pair,529,61,630)
    line(d.blessing,635,38,640)
    ornament(712)
    line('R S V P',785,40,460,sans)
    line(d.contact,863,41,615)
    line(d.phone,935,35,605,sans)
    line(d.reply,1012,33,580)
  }else{
    const e=d.events[side-2]
    const time=e.time?new Date('2000-01-01T'+e.time).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}):''
    if(lotus){
      line(e.title,396,118,632,script)
      line(pair,510,42,590)
      ornament(580)
      line(format(e.date),670,59,620)
      line(time,754,38,595,sans)
      line([e.hall,e.venue].filter(Boolean).join(' · '),849,41,670)
      line(e.address,921,34,630,sans)
      line(e.note,1015,36,630)
      return
    }
    line(pair,350,43,515)
    line(e.title,508,130,626,script)
    ornament(608)
    line([format(e.date),time].filter(Boolean).join('  •  '),684,42,630,sans)
    line(e.hall,797,54,614)
    line(e.venue,873,39,610)
    line(e.address,936,32,606,sans)
    line(e.note,1020,34,605)
  }
}
