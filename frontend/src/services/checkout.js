let loading;
export function loadCheckout(){
  if(window.Razorpay)return Promise.resolve(window.Razorpay);
  if(!loading)loading=new Promise((resolve,reject)=>{
    const script=document.createElement('script');script.src='https://checkout.razorpay.com/v1/checkout.js';script.async=true;
    script.onload=()=>window.Razorpay?resolve(window.Razorpay):reject(new Error('Checkout unavailable'));
    script.onerror=()=>{script.remove();reject(new Error('Checkout could not load'));};document.head.appendChild(script);
  }).catch(e=>{loading=null;throw e;});
  return loading;
}
export const testPaymentsEnabled=import.meta.env.VITE_ENABLE_TEST_PAYMENTS==='true';
export async function openTestCheckout(request,order){
  if(!testPaymentsEnabled)throw new Error('Test checkout is disabled.');
  const Razorpay=await loadCheckout();
  const config=await request('/customer/orders/'+order._id+'/payment',{method:'POST'});
  if(!config.key?.startsWith('rzp_test_'))throw new Error('Only Razorpay test-mode keys are accepted by this frontend.');
  return new Promise((resolve,reject)=>{
    const checkout=new Razorpay({key:config.key,order_id:config.orderId,amount:config.amount,currency:config.currency,name:'SmartDine',description:'Test order payment',handler:async proof=>{try{resolve(await request('/customer/orders/'+order._id+'/payment/verify',{method:'POST',body:{razorpay_order_id:proof.razorpay_order_id,razorpay_payment_id:proof.razorpay_payment_id,razorpay_signature:proof.razorpay_signature}}));}catch(e){reject(e);}},modal:{ondismiss:()=>reject(new Error('Checkout closed. Payment not verified.'))},theme:{color:'#17382c'}});
    checkout.on('payment.failed',()=>reject(new Error('Test payment failed. Check order status before retrying.')));checkout.open();
  });
}
