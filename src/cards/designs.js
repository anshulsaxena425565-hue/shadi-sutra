const art=import.meta.glob('./*.webp',{eager:true,import:'default'})
const designs=[
 ['w0','Raj Mahal','Wedding',199,'#66182a',315,901,680],
 ['w1','Gulabi Bagh','Wedding',149,'#731940',227,878,605],
 ['f2','Sunehri','Photo',299,'#762539',326,1190,540],
 ['w3','Mehndi Ki Raat','Mehndi',149,'#863044',274,1150,665],
 ['f0','Phoolon Ka Aangan','Mehndi',99,'#284e40',270,850,675],
 ['f3','Genda & Gulab','Photo',249,'#772c41',305,1190,625],
 ['w2','Noor','Wedding',149,'#533329',252,945,697],
 ['f1','Haldi Dhoop','Haldi',99,'#783719',204,900,704]
].map(([id,name,type,price,ink,top,bottom,width])=>({id,name,type,price,ink,top,bottom,width,photo:type==='Photo',src:art['./'+id+'.webp']}))
designs.unshift({id:'rajwada',name:'Rajwada',type:'Full PDF',price:499,ink:'#711933',suite:true,src:art['./r0.webp'],frames:[0,1,2,3].map(i=>art['./r'+i+'.webp'])})
designs.unshift({id:'kamal',name:'Kamal Bagh',type:'Full PDF',price:499,ink:'#852949',suite:true,lotus:true,src:art['./k0.webp'],frames:[0,1,2,3].map(i=>art['./k'+i+'.webp'])})
export {designs as cardDesigns}
