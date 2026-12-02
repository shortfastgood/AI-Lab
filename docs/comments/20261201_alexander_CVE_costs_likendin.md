The problem is framed very well. For two decades, defects were set aside in favour of new features. CVE awareness has improved only recently, driven more by customer demands than by genuine understanding. 

Many projects are seriously behind with updates. In 2025, I saw a well-built operational project still using Oracle 6, leaving it exposed to CVEs that should have disappeared long ago.

Accumulated technical debt often makes it impossible for professionals to reduce the noise; they can only add to it. Components can reduce it, but everyone in the dependency chain must contribute, from the operating system to the applications. AI can help, but technical professionals need practical techniques to escape this situation, plus considerable imagination.

I have achieved some results by limiting dependencies. We often import a library although we use only a few functions, so I asked AI to extract them into a separate file compiled with my application, making it more compact. AI can repeat this process whenever the library is updated.

