// J2000 catalog positions (hours, degrees) and approximate distances (light years).
// Fraknoi, Morrison & Wolff, OpenStax Astronomy 2e, Appendix J.
const guideStars=[
 ['Sirius',6+45.2/60,-16-43/60,8.6],['Canopus',6.4,-52.7,309],
 ['Arcturus',14+15.7/60,19+11/60,36.72],['Vega',18+36.9/60,38+47/60,25.04],
 ['Capella',5+16.7/60,46,42.8],['Antares',16+29.4/60,-26-26/60,554],
 ['Altair',19+50.8/60,8+52/60,16.73],['Achernar',1+37.7/60,-57-14/60,139]
];
guideStars.forEach(([,ra,dec,ly],i)=>A.DefineStar('Star'+(i+1),ra,dec,ly));
function skyAt(date,lat,lonDeg){
 const observer=new A.Observer(lat,lonDeg,0);
 const objects=[...bodies.slice(0,7),...guideStars.map(star=>star[0])].map((name,i)=>{
  const eq=A.Equator(i<7?name:'Star'+(i-6),date,observer,true,true);
  const {azimuth,altitude}=A.Horizon(date,observer,eq.ra,eq.dec);
  // Looking up with north at the top puts east on the left.
  const a=azimuth*Math.PI/180,r=1-altitude/90;
  const direction=['N','NE','E','SE','S','SW','W','NW'][Math.round(azimuth/45)%8];
  return {name,star:i>=7,azimuth,altitude,direction,x:-r*Math.sin(a),y:-r*Math.cos(a)}
 });
 const phase=A.MoonPhase(date);
 const next=A.SearchMoonQuarter(date);
 return {objects,phase,lit:Math.round(100*A.Illumination('Moon',date).phase_fraction),
  nextDate:next.time.date,nextName:['New moon','First quarter','Full moon','Last quarter'][next.quarter]}
}
