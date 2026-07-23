export class WebRTCManager {
    private peer: RTCPeerConnection | null = null;
    private localStream: MediaStream | null = null;

    private onSpeakingCallback?: (speaking: boolean) => void;
    private speaking = false;

    async init() {
        this.localStream = await navigator.mediaDevices.getUserMedia({
            audio: true,
        });

        this.peer = new RTCPeerConnection({
            iceServers: [
                {
                    urls: "stun:stun.l.google.com:19302",
                },
            ],
        });

        this.localStream.getTracks().forEach((track) => {
            this.peer!.addTrack(track, this.localStream!);
        });

        this.peer.ontrack = (event) => {
            const stream = event.streams[0];

            // Play remote audio
            const audio = new Audio();
            audio.srcObject = stream;
            audio.autoplay = true;
            audio.play().catch(console.error);

            // Detect speech
            const context = new AudioContext();
            const source = context.createMediaStreamSource(stream);
            const analyser = context.createAnalyser();

            analyser.fftSize = 512;
            source.connect(analyser);

            const data = new Uint8Array(analyser.frequencyBinCount);

            const detectSpeaking = () => {
                analyser.getByteFrequencyData(data);

                const average =
                    data.reduce((sum, value) => sum + value, 0) / data.length;

                const speaking = average > 10;

                if (speaking !== this.speaking) {
                    this.speaking = speaking;
                    this.onSpeakingCallback?.(speaking);
                }

                requestAnimationFrame(detectSpeaking);
            };

            detectSpeaking();
        };
    }

    async makeOffer() {
        const offer = await this.peer!.createOffer();
        await this.peer!.setLocalDescription(offer);

        return offer;
    }

    async handleOffer(offer: RTCSessionDescriptionInit) {
        await this.peer!.setRemoteDescription(offer);

        const answer = await this.peer!.createAnswer();
        await this.peer!.setLocalDescription(answer);

        return answer;
    }

    async handleAnswer(answer: RTCSessionDescriptionInit) {
        await this.peer!.setRemoteDescription(answer);
    }

    async handleIceCandidate(candidate: RTCIceCandidateInit) {
        await this.peer!.addIceCandidate(candidate);
    }

    onIceCandidate(callback: (candidate: RTCIceCandidate) => void) {
        this.peer!.onicecandidate = (event) => {
            if (event.candidate) {
                callback(event.candidate);
            }
        };
    }

    onSpeaking(callback: (speaking: boolean) => void) {
        this.onSpeakingCallback = callback;
    }

    toggleMute(isMuted: boolean) {
        this.localStream?.getAudioTracks().forEach((track) => {
            track.enabled = !isMuted;
        });
    }

    destroy() {
        this.localStream?.getTracks().forEach((track) => track.stop());
        this.peer?.close();

        this.localStream = null;
        this.peer = null;
    }
}