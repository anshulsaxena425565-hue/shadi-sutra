export const pages=['Cover','Invitation','Mehndi','Haldi','Sangeet','Wedding','Reception','RSVP']
export const frames=[0,1,1,2,3,0,3,1]
export const suiteDefaults={
  prayer:'॥ श्री गणेशाय नमः ॥',familyA:'Smt. Kavita & Shri Rajesh Sharma',familyB:'Smt. Meera & Shri Sanjay Kapoor',
  invitation:'We invite you to celebrate the marriage of',
  farewell:'With love & gratitude',blessing:'Your presence will be our greatest blessing.',
  contact:'The Sharma & Kapoor families',phone:'',reply:'Kindly respond by 1 February 2027',
  events:[
    ['Mehndi','2027-02-17','16:00','Lotus Courtyard','Wear your favourite shade of green'],
    ['Haldi','2027-02-18','10:00','Palace Gardens','Dress in sunshine yellow'],
    ['Sangeet','2027-02-18','19:00','Sheesh Mahal','A night of music, dance & dinner'],
    ['Shubh Vivah','2027-02-19','17:30','Lakeside Mandap','Baraat at 5:30 pm • Pheras at 7 pm'],
    ['Reception','2027-02-20','19:30','Grand Ballroom','Dinner and dancing under the stars']
  ].map(([title,date,time,hall,note])=>({title,date,time,hall,note,venue:'The Leela Palace',address:'Lake Pichola, Udaipur'})),
  omitted:[]
}
export const suiteFields=[
 [['prayer','Invocation'],['title','Cover heading'],['first','First name'],['second','Second name']],
 [['host','Opening line'],['invitation','Invitation message'],['familyA','First family'],['familyB','Second family']],
 ...pages.slice(2,7).map(()=>[['title','Event name'],['date','Date'],['time','Time'],['hall','Hall or ceremony area'],['venue','Venue'],['address','Address'],['note','Schedule or dress code']]),
 [['farewell','Closing heading'],['blessing','Message'],['contact','RSVP contact'],['phone','Phone or email'],['reply','Reply by']]
]
export function drawSuite({data:d,side,line,ornament,script,serif,sans}){
  const format=date=>date?new Date(date+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}):''
  const pair=[d.first,d.second].filter(Boolean).join(' & ')
  const wedding=d.events[3]
  if(side===0){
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
  }else if(side===7){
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
