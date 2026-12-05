/* global window -- Evaluated by Chromium in the preview. */
module.exports = function mockPreviewDate(page, ...date) {
    return page.evaluateOnNewDocument(
        parts => {
            const RealDate = window.Date;
            let offset;
            window.setPreviewDate = (...next) => {
                offset = new RealDate(...next).getTime() - RealDate.now();
            };
            window.setPreviewDate(...parts);
            const now = () => RealDate.now() + offset;
            window.Date = new Proxy(RealDate, {
                apply: () => new RealDate(now()).toString(),
                construct: (target, args, newTarget) =>
                    Reflect.construct(target, args.length ? args : [now()], newTarget),
                get: (target, property, receiver) =>
                    property === 'now' ? now : Reflect.get(target, property, receiver),
            });
        },
        date.length ? date : [2026, 10, 15, 12],
    );
};
