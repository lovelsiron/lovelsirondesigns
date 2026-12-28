"use client";

export default function GrainBackground() {
    return (
        <>
            <div className="grunge-backdrop" aria-hidden="true">
                <div className="grunge-clouds" />
                <div className="grunge-speckles" />
                <div className="grunge-vignette" />
            </div>
            <div className="grain-container" aria-hidden="true">
                <div className="grain-texture" />
            </div>
        </>
    );
}
