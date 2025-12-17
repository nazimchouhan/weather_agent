const openaikey="";
import OpenAI from "openai";
import readlineSync from "readline-sync";


const client = new OpenAI({
    apiKey:openaikey
});

function getWeatherDetails(city){
    if(city.toLowerCase()=='patiala'){
        return '10°C';
    }
    if(city.toLowerCase()=='mohali'){
        return '14°C';
    }
    return "Weather data not available";

}
const system_prompt=`
You are an AI Assistant with START, PLAN, ACTION, Observation and Output State.
Wait for the user prompt and first PLAN using available tools.
After planning take the action with appropriate tools and wait for Observation based on Action.
Once you get the Observations, Return the AI response based on START prompt and Observations.

Strictly Follow the JSON OUTPUT format.

Available Tools:
- function getWeatherDetails(city:string):string
getWeatherDetails is a function that accepts city as string and return the weather details
Example:
START
{"type":"user","user":"What is the sum of weather of Patiala and Mohali?"}
{"type":"Plan","plan":"I will call the getWeatherDetails for Patiala"}
{type":"action","function":"getWeatherDetails","input":"patiala"}
{"type":"Observation","Observation":"14°C"}
{"type":"Plan","plan":"I will call the getWeatherDetails for Mohali"}
{type":"action","function":"getWeatherDetails","input":"Mohali"}
{"type":"Observation","Observation":"10°C"}
{"type":"Output","Output":"The sum of weather of patiala and Mohali is 24°C"}
`;

const tools={
    "getWeatherDetails":getWeatherDetails,
}


const  messages=[
    {
        role:"system",
        content:system_prompt,

    }
]

while(true){

    const userinput=readlineSync.question('>> ');
    const q={
        role:'user',
        content:userinput,
    };
    messages.push({role:'user',content:userinput});
    while(true){
        const chat1=await client.chat.completions.create({
            model:'gpt-4o',
            messages:messages,
            response_format:{type:'json_object'},
        });

        const result=chat1.choices[0].message.content;
        messages.push({role:'assistant',content:result});
        
        const call=JSON.parse(result);
        console.log(call);
        if(call.type=='output'){
            console.log(`${call.output}`);
            break;
        }
        else if(call.type=='action'){
            const fn=tools[call.function];
            const observation=fn(call.input);
            const obs={type:'Observation',observation:observation};
            messages.push({role:'developer',content:JSON.stringify(obs)});
        }
    }
}