
const toggle=document.querySelector(".menu-toggle"),nav=document.querySelector(".nav");
toggle?.addEventListener("click",()=>{const open=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open));});
document.querySelectorAll("[data-year]").forEach(el=>el.textContent=new Date().getFullYear());
document.getElementById("contactForm")?.addEventListener("submit",e=>{
 e.preventDefault();
 const form=e.currentTarget, data=new FormData(form);
 const subject=encodeURIComponent("Website enquiry: "+data.get("topic"));
 const body=encodeURIComponent("Name: "+data.get("name")+"\nEmail: "+data.get("email")+"\nCompany: "+data.get("company")+"\nTopic: "+data.get("topic")+"\n\n"+data.get("message"));
 const status=document.getElementById("formStatus");
 status.textContent="Your email application will open when you choose a public contact email. For now, please connect through LinkedIn.";
});
