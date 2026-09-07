const fallback = [
  { symbol: "BTC", name: "Bitcoin", price: 112408.31, change: 2.48 },
  { symbol: "ETH", name: "Ethereum", price: 4672.09, change: 1.86 },
  { symbol: "SOL", name: "Solana", price: 201.48, change: -0.72 },
  { symbol: "ADA", name: "Cardano", price: 0.86, change: 1.12 },
  { symbol: "XRP", name: "XRP", price: 2.18, change: -0.31 },
];

type MarketCoin = (typeof fallback)[number];
const coinIds:Record<string,string>={BTC:"bitcoin",ETH:"ethereum",SOL:"solana",ADA:"cardano",XRP:"ripple"};
const rangeDays:Record<string,number>={"1H":1,"24H":1,"7D":7,"1M":30,"1Y":365};

function selectedSymbols(request:Request){const requested=new URL(request.url).searchParams.get("assets")?.split(",").map(value=>value.trim().toUpperCase()).filter(value=>coinIds[value]);return requested?.length?requested:["BTC","ETH","SOL"];}
function sample(values:number[],count=20){if(values.length<=count)return values;return Array.from({length:count},(_,index)=>values[Math.round(index*(values.length-1)/(count-1))]);}
function portfolio(history:number[],coins:MarketCoin[],liveHistory:boolean){const currentValue=coins.reduce((sum,coin)=>sum+coin.price,0);const clean=history.filter(Number.isFinite);const values=clean.length>1?clean:[currentValue,currentValue];const startValue=values[0]||currentValue;return{history:values,currentValue,startValue,gain:currentValue-startValue,change:startValue?((currentValue-startValue)/startValue)*100:0,liveHistory};}
function estimatedPortfolio(coins:MarketCoin[],range:string){const current=coins.reduce((sum,coin)=>sum+coin.price,0);const weightedChange=current?coins.reduce((sum,coin)=>sum+coin.price*coin.change,0)/current:0;const factor:Record<string,number>={"1H":0.2,"24H":1,"7D":1.7,"1M":2.5,"1Y":4};const estimate=Math.max(-75,Math.min(150,weightedChange*(factor[range]??1)));const start=current/(1+estimate/100);const history=Array.from({length:12},(_,index)=>start+(current-start)*(index/11));return portfolio(history,coins,false);}

async function currentMarket():Promise<{source:string;live:boolean;coins:MarketCoin[]}> {
  try {
    const response=await fetch("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,cardano,ripple&vs_currencies=usd&include_24hr_change=true",{headers:{accept:"application/json"},next:{revalidate:60}});
    if(!response.ok)throw new Error("CoinGecko unavailable");
    const data=await response.json() as Record<string,{usd:number;usd_24h_change:number}>;
    const map=[["bitcoin","BTC","Bitcoin"],["ethereum","ETH","Ethereum"],["solana","SOL","Solana"],["cardano","ADA","Cardano"],["ripple","XRP","XRP"]] as const;
    return{source:"CoinGecko",live:true,coins:map.map(([id,symbol,name])=>({symbol,name,price:data[id].usd,change:data[id].usd_24h_change}))};
  } catch {
    try {
      const response=await fetch("https://api.kraken.com/0/public/Ticker?pair=XBTUSD,ETHUSD,SOLUSD,ADAUSD,XRPUSD",{headers:{accept:"application/json"},next:{revalidate:60}});
      if(!response.ok)throw new Error("Kraken unavailable");
      const data=await response.json() as {error?:string[];result?:Record<string,{c:string[];o:string}>};
      if(data.error?.length||!data.result)throw new Error("Kraken returned no data");
      const map=[["XXBTZUSD","BTC","Bitcoin"],["XETHZUSD","ETH","Ethereum"],["SOLUSD","SOL","Solana"],["ADAUSD","ADA","Cardano"],["XXRPZUSD","XRP","XRP"]] as const;
      return{source:"Kraken",live:true,coins:map.map(([pair,symbol,name])=>{const row=data.result![pair];const price=Number(row.c[0]),open=Number(row.o);return{symbol,name,price,change:((price-open)/open)*100};})};
    } catch {
      try {
        const map=[["BTCUSDT","BTC","Bitcoin"],["ETHUSDT","ETH","Ethereum"],["SOLUSDT","SOL","Solana"],["ADAUSDT","ADA","Cardano"],["XRPUSDT","XRP","XRP"]] as const;
        const coins=await Promise.all(map.map(async([pair,symbol,name])=>{const response=await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${pair}`,{headers:{accept:"application/json"},next:{revalidate:60}});if(!response.ok)throw new Error("Binance unavailable");const data=await response.json() as {lastPrice:string;priceChangePercent:string};return{symbol,name,price:Number(data.lastPrice),change:Number(data.priceChangePercent)};}));
        return{source:"Binance",live:true,coins};
      } catch { return{source:"Cached fallback",live:false,coins:fallback}; }
    }
  }
}

async function historicalPortfolio(symbols:string[],range:string,coins:MarketCoin[]){
  try {
    const days=rangeDays[range]??1;
    const cutoff=range==="1H"?Date.now()-60*60*1000:0;
    const histories=await Promise.all(symbols.map(async symbol=>{const response=await fetch(`https://api.coingecko.com/api/v3/coins/${coinIds[symbol]}/market_chart?vs_currency=usd&days=${days}`,{headers:{accept:"application/json"},next:{revalidate:300}});if(!response.ok)throw new Error("History unavailable");const data=await response.json() as {prices:Array<[number,number]>};const values=data.prices.filter(([timestamp])=>!cutoff||timestamp>=cutoff).map(([,price])=>price);if(values.length<2)throw new Error("Insufficient history");return sample(values); }));
    const length=Math.min(...histories.map(values=>values.length));
    const combined=Array.from({length},(_,index)=>histories.reduce((sum,values)=>sum+values[Math.round(index*(values.length-1)/(length-1))],0));
    return portfolio(combined,coins,true);
  } catch { return estimatedPortfolio(coins,range); }
}

export async function GET(request:Request){const symbols=selectedSymbols(request);const range=new URL(request.url).searchParams.get("range")??"24H";const market=await currentMarket();const coins=market.coins.filter(coin=>symbols.includes(coin.symbol));return Response.json({...market,coins,portfolio:await historicalPortfolio(symbols,range,coins)});}
