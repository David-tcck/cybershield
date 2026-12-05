// Khối 3D: LiteLLM ở cuối đường, là cửa duy nhất đi ra ngoài.
const llmBox = box('litellm', 'LiteLLM', 'cửa duy nhất ra mọi LLM', X.llm, 0, 0, 5, 10, 34, 0xf97316);
box('litellm', 'Nhà cung cấp', 'OpenAI · Anthropic · Vertex', X.llm + 16, 16, 0, 10, 3.4, 12, 0x94a3b8);
link(new THREE.Vector3(X.llm + 3, 5, 0), new THREE.Vector3(X.llm + 12, 14, 0));
