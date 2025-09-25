import React, { createContext, useState } from 'react';
import runChat from '../config/gemini'; 

export const Context = createContext();

const ContextProvider = ({ children }) => {
  const [input, setInput] = useState("");
  const [recentPrompt, setRecentPrompt] = useState("");
  const [prevPrompt, setPrevPrompts] = useState([]);
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resultData, setResultData] = useState("");

  const delayPara = (index, nextWord) => {
    setTimeout(() => {
      setResultData((prev) => prev + nextWord);
    }, 75 * index);
  };

  const onSent = async (prompt) => {
  setResultData("");
  setLoading(true);
  setShowResult(true);
  setRecentPrompt(input);
  setPrevPrompts(prev=>[...prev,input])

  try {
    const text = await runChat(input); // already returns a string now

    if (!text || typeof text !== "string") {
      setResultData("⚠️ Invalid response from model.");
      setLoading(false);
      return;
    }

    let responseArray = text.split("**");
    let newResponse = "";

    for (let i = 0; i < responseArray.length; i++) {
      if (i === 0 || i % 2 !== 1) {
        newResponse += responseArray[i] + "</b>";
      } else {
        newResponse += "<b>" + responseArray[i] + "</b>";
      }
    }

    let newResponse2 = newResponse.split("*").join("</br>");
    let newResponseArray = newResponse2.split(" ");

    for (let i = 0; i < newResponseArray.length; i++) {
      const nextWord = newResponseArray[i];
      delayPara(i, nextWord + " ");
    }

    setLoading(false);
    setInput("");
  } catch (error) {
    console.error("Error in onSent:", error);
    setResultData("Something went wrong.");
    setLoading(false);
  }
};


  const contextValue = {
    prevPrompt,
    setPrevPrompts,
    onSent,
    setRecentPrompt,
    recentPrompt,
    showResult,
    loading,
    resultData,
    input,
    setInput,
  };

  return (
    <Context.Provider value={contextValue}>
      {children}
    </Context.Provider>
  );
};

export default ContextProvider;
